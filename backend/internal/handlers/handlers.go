package handlers

import (
	"context"
	"crypto/subtle"
	"errors"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
	"github.com/microcosm-cc/bluemonday"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
	"golang.org/x/crypto/bcrypt"
)

type Handler struct {
	database           *mongo.Database
	articlesAdminToken string
	jwtSecret          []byte
	htmlPolicy         *bluemonday.Policy
}

func New(database *mongo.Database, articlesAdminToken, jwtSecret string) *Handler {
	policy := bluemonday.UGCPolicy()
	policy.AllowAttrs("href", "title", "target", "rel").OnElements("a")
	policy.AllowAttrs("src", "alt", "title").OnElements("img")
	policy.RequireParseableURLs(true)
	policy.AllowURLSchemes("http", "https", "mailto")
	return &Handler{
		database:           database,
		articlesAdminToken: articlesAdminToken,
		jwtSecret:          []byte(jwtSecret),
		htmlPolicy:         policy,
	}
}

func (h *Handler) Health(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.Context(), 3*time.Second)
	defer cancel()
	if err := h.database.Client().Ping(ctx, nil); err != nil {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "Database tidak tersedia"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{"status": "ok"}})
}

func (h *Handler) List(c *fiber.Ctx, collectionName string) error {
	cursor, err := h.database.Collection(collectionName).Find(
		c.Context(),
		bson.M{},
		options.Find().SetSort(bson.D{{Key: "publishedAt", Value: -1}, {Key: "date", Value: -1}}),
	)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal mengambil data"})
	}
	defer cursor.Close(c.Context())

	documents := make([]bson.M, 0)
	if err := cursor.All(c.Context(), &documents); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal membaca data"})
	}
	for _, document := range documents {
		if id, ok := document["_id"].(primitive.ObjectID); ok {
			document["id"] = id.Hex()
			delete(document, "_id")
		}
	}
	return c.JSON(fiber.Map{"data": documents})
}

func (h *Handler) ArticleBySlug(c *fiber.Ctx) error {
	slug := c.Params("slug")
	var article bson.M
	err := h.database.Collection("articles").FindOne(c.Context(), bson.M{"slug": slug}).Decode(&article)
	if errors.Is(err, mongo.ErrNoDocuments) {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Artikel tidak ditemukan"})
	}
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal mengambil artikel"})
	}
	if id, ok := article["_id"].(primitive.ObjectID); ok {
		article["id"] = id.Hex()
		delete(article, "_id")
	}
	return c.JSON(fiber.Map{"data": article})
}

func (h *Handler) EventByID(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID event tidak valid"})
	}

	var event bson.M
	err = h.database.Collection("events").FindOne(c.Context(), bson.M{"_id": id}).Decode(&event)
	if errors.Is(err, mongo.ErrNoDocuments) {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Event tidak ditemukan"})
	}
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal mengambil event"})
	}
	event["id"] = id.Hex()
	delete(event, "_id")
	return c.JSON(fiber.Map{"data": event})
}

func (h *Handler) MosqueProfile(c *fiber.Ctx) error {
	var profile bson.M
	err := h.database.Collection("mosque_profiles").FindOne(c.Context(), bson.M{}).Decode(&profile)
	if errors.Is(err, mongo.ErrNoDocuments) {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Profil masjid belum tersedia"})
	}
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal mengambil profil masjid"})
	}
	if id, ok := profile["_id"].(primitive.ObjectID); ok {
		profile["id"] = id.Hex()
		delete(profile, "_id")
	}
	return c.JSON(fiber.Map{"data": profile})
}

func (h *Handler) AnnouncementByID(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID pengumuman tidak valid"})
	}

	var announcement bson.M
	err = h.database.Collection("announcements").FindOne(c.Context(), bson.M{"_id": id}).Decode(&announcement)
	if errors.Is(err, mongo.ErrNoDocuments) {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Pengumuman tidak ditemukan"})
	}
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal mengambil pengumuman"})
	}
	announcement["id"] = id.Hex()
	delete(announcement, "_id")
	return c.JSON(fiber.Map{"data": announcement})
}

func (h *Handler) CreateAnnouncement(c *fiber.Ctx) error {
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	var body bson.M
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "JSON tidak valid"})
	}
	message, ok := body["message"].(string)
	if !ok || strings.TrimSpace(message) == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Field message wajib diisi"})
	}
	body["message"] = strings.TrimSpace(message)

	announcementType, _ := body["type"].(string)
	if announcementType == "" {
		announcementType = "info"
	}
	if announcementType != "info" && announcementType != "warning" && announcementType != "urgent" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Type harus info, warning, atau urgent"})
	}
	body["type"] = announcementType
	if linkText, ok := body["linkText"].(string); ok {
		body["linkText"] = strings.TrimSpace(linkText)
	}
	if linkURL, ok := body["linkUrl"].(string); ok {
		body["linkUrl"] = strings.TrimSpace(linkURL)
	}
	body["_id"] = primitive.NewObjectID()

	if _, err := h.database.Collection("announcements").InsertOne(c.Context(), body); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menyimpan pengumuman"})
	}
	body["id"] = body["_id"].(primitive.ObjectID).Hex()
	delete(body, "_id")
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{"data": body})
}

func (h *Handler) UpdateAnnouncement(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID pengumuman tidak valid"})
	}
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	var body bson.M
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "JSON tidak valid"})
	}
	delete(body, "_id")
	delete(body, "id")
	if announcementType, ok := body["type"].(string); ok &&
		announcementType != "info" && announcementType != "warning" && announcementType != "urgent" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Type harus info, warning, atau urgent"})
	}

	result, err := h.database.Collection("announcements").UpdateOne(
		c.Context(),
		bson.M{"_id": id},
		bson.M{"$set": body},
	)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal memperbarui pengumuman"})
	}
	if result.MatchedCount == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Pengumuman tidak ditemukan"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{"updated": true}})
}

func (h *Handler) DeleteAnnouncement(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID pengumuman tidak valid"})
	}
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	result, err := h.database.Collection("announcements").DeleteOne(c.Context(), bson.M{"_id": id})
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menghapus pengumuman"})
	}
	if result.DeletedCount == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Pengumuman tidak ditemukan"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{"deleted": true}})
}

func (h *Handler) KasSummary(c *fiber.Ctx) error {
	var summary bson.M
	err := h.database.Collection("kas_summaries").FindOne(c.Context(), bson.M{}).Decode(&summary)
	if errors.Is(err, mongo.ErrNoDocuments) {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Ringkasan kas belum tersedia"})
	}
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal mengambil ringkasan kas"})
	}
	if id, ok := summary["_id"].(primitive.ObjectID); ok {
		summary["id"] = id.Hex()
		delete(summary, "_id")
	}
	return c.JSON(fiber.Map{"data": summary})
}

func (h *Handler) ListTransactions(c *fiber.Ctx) error {
	cursor, err := h.database.Collection("transactions").Find(
		c.Context(),
		bson.M{},
		options.Find().SetSort(bson.D{{Key: "date", Value: -1}}),
	)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal mengambil transaksi"})
	}
	defer cursor.Close(c.Context())

	var transactions []bson.M
	if err := cursor.All(c.Context(), &transactions); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal membaca transaksi"})
	}
	for _, transaction := range transactions {
		if id, ok := transaction["_id"].(primitive.ObjectID); ok {
			transaction["id"] = id.Hex()
			delete(transaction, "_id")
		}
	}
	return c.JSON(fiber.Map{"data": transactions})
}

func (h *Handler) ListProjects(c *fiber.Ctx) error {
	cursor, err := h.database.Collection("projects").Find(c.Context(), bson.M{})
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal mengambil proyek"})
	}
	defer cursor.Close(c.Context())

	var projects []bson.M
	if err := cursor.All(c.Context(), &projects); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal membaca proyek"})
	}
	for _, project := range projects {
		if id, ok := project["_id"].(primitive.ObjectID); ok {
			project["id"] = id.Hex()
			delete(project, "_id")
		}
	}
	return c.JSON(fiber.Map{"data": projects})
}

func (h *Handler) GalleryByID(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID galeri tidak valid"})
	}

	var image bson.M
	err = h.database.Collection("gallery").FindOne(c.Context(), bson.M{"_id": id}).Decode(&image)
	if errors.Is(err, mongo.ErrNoDocuments) {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Gambar galeri tidak ditemukan"})
	}
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal mengambil gambar galeri"})
	}
	image["id"] = id.Hex()
	delete(image, "_id")
	return c.JSON(fiber.Map{"data": image})
}

func (h *Handler) CreateGalleryImage(c *fiber.Ctx) error {
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	var body bson.M
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "JSON tidak valid"})
	}
	url, ok := body["url"].(string)
	alt, altOK := body["alt"].(string)
	if !ok || strings.TrimSpace(url) == "" || !altOK || strings.TrimSpace(alt) == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Field url dan alt wajib diisi"})
	}
	body["url"] = strings.TrimSpace(url)
	body["alt"] = strings.TrimSpace(alt)
	if caption, ok := body["caption"].(string); ok {
		body["caption"] = strings.TrimSpace(caption)
	}
	body["_id"] = primitive.NewObjectID()

	if _, err := h.database.Collection("gallery").InsertOne(c.Context(), body); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menyimpan gambar galeri"})
	}
	body["id"] = body["_id"].(primitive.ObjectID).Hex()
	delete(body, "_id")
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{"data": body})
}

func (h *Handler) UpdateGalleryImage(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID galeri tidak valid"})
	}
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	var body bson.M
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "JSON tidak valid"})
	}
	delete(body, "_id")
	delete(body, "id")
	result, err := h.database.Collection("gallery").UpdateOne(
		c.Context(),
		bson.M{"_id": id},
		bson.M{"$set": body},
	)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal memperbarui gambar galeri"})
	}
	if result.MatchedCount == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Gambar galeri tidak ditemukan"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{"updated": true}})
}

func (h *Handler) DeleteGalleryImage(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID galeri tidak valid"})
	}
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	result, err := h.database.Collection("gallery").DeleteOne(c.Context(), bson.M{"_id": id})
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menghapus gambar galeri"})
	}
	if result.DeletedCount == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Gambar galeri tidak ditemukan"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{"deleted": true}})
}

func (h *Handler) UploadGalleryImage(c *fiber.Ctx) error {
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	file, err := c.FormFile("file")
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "File gambar wajib dikirim"})
	}
	const maxFileSize = 5 * 1024 * 1024
	if file.Size > maxFileSize {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Ukuran file maksimal 5 MB"})
	}

	source, err := file.Open()
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "File tidak dapat dibaca"})
	}
	defer source.Close()

	header := make([]byte, 512)
	if _, err := io.ReadFull(source, header); err != nil && err != io.ErrUnexpectedEOF {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "File tidak dapat diperiksa"})
	}
	contentType := http.DetectContentType(header)
	allowedTypes := map[string]bool{
		"image/jpeg": true,
		"image/png":  true,
		"image/webp": true,
	}
	if !allowedTypes[contentType] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format file harus JPG, PNG, atau WebP"})
	}
	if _, err := source.Seek(0, io.SeekStart); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal memproses file"})
	}

	uploadDir := filepath.Join("public", "uploads", "gallery")
	if err := os.MkdirAll(uploadDir, 0o755); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menyiapkan folder upload"})
	}
	extension := map[string]string{
		"image/jpeg": ".jpg",
		"image/png":  ".png",
		"image/webp": ".webp",
	}[contentType]
	filename := primitive.NewObjectID().Hex() + extension
	destinationPath := filepath.Join(uploadDir, filename)
	destination, err := os.Create(destinationPath)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menyimpan file"})
	}
	defer destination.Close()
	if _, err := io.Copy(destination, source); err != nil {
		_ = os.Remove(destinationPath)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menyimpan file"})
	}

	return c.Status(fiber.StatusCreated).JSON(fiber.Map{"data": fiber.Map{
		"url": "/uploads/gallery/" + filename,
	}})
}

func (h *Handler) PrayerTimesByDate(c *fiber.Ctx) error {
	date := c.Params("date")
	if date == "" {
		date = time.Now().Format("2006-01-02")
	}

	var prayer bson.M
	err := h.database.Collection("prayer_times").FindOne(c.Context(), bson.M{"date": date}).Decode(&prayer)
	if errors.Is(err, mongo.ErrNoDocuments) {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Jadwal sholat untuk tanggal tersebut belum tersedia"})
	}
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal mengambil jadwal sholat"})
	}
	if id, ok := prayer["_id"].(primitive.ObjectID); ok {
		prayer["id"] = id.Hex()
		delete(prayer, "_id")
	}
	return c.JSON(fiber.Map{"data": prayer})
}

func (h *Handler) UpsertPrayerTimes(c *fiber.Ctx) error {
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	var body bson.M
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "JSON tidak valid"})
	}
	delete(body, "_id")
	delete(body, "id")

	required := []string{"date", "hijriDate", "subuh", "terbit", "dzuhur", "ashar", "maghrib", "isya"}
	for _, key := range required {
		value, ok := body[key].(string)
		if !ok || strings.TrimSpace(value) == "" {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Field jadwal sholat wajib tidak boleh kosong"})
		}
		body[key] = strings.TrimSpace(value)
	}
	if _, err := time.Parse("2006-01-02", body["date"].(string)); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format date harus YYYY-MM-DD"})
	}

	result, err := h.database.Collection("prayer_times").ReplaceOne(
		c.Context(),
		bson.M{"date": body["date"]},
		body,
		options.Replace().SetUpsert(true),
	)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menyimpan jadwal sholat"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{
		"saved":         true,
		"matchedCount":  result.MatchedCount,
		"upsertedCount": result.UpsertedCount,
	}})
}

func (h *Handler) UpsertKasSummary(c *fiber.Ctx) error {
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	var body bson.M
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "JSON tidak valid"})
	}
	delete(body, "_id")
	delete(body, "id")
	for _, key := range []string{"totalBalance", "monthlyIncome", "monthlyExpense"} {
		value, ok := body[key].(float64)
		if !ok || value < 0 {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Nilai kas harus berupa angka tidak negatif"})
		}
		body[key] = int64(value)
	}
	body["lastUpdated"] = time.Now().UTC()

	result, err := h.database.Collection("kas_summaries").ReplaceOne(
		c.Context(),
		bson.M{},
		body,
		options.Replace().SetUpsert(true),
	)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menyimpan ringkasan kas"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{
		"saved":         true,
		"matchedCount":  result.MatchedCount,
		"upsertedCount": result.UpsertedCount,
	}})
}

func (h *Handler) CreateTransaction(c *fiber.Ctx) error {
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	var body bson.M
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "JSON tidak valid"})
	}
	description, ok := body["description"].(string)
	if !ok || strings.TrimSpace(description) == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Field description wajib diisi"})
	}
	transactionType, ok := body["type"].(string)
	if !ok || (transactionType != "income" && transactionType != "expense") {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Type harus income atau expense"})
	}
	amount, ok := body["amount"].(float64)
	if !ok || amount < 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Amount harus berupa angka tidak negatif"})
	}
	dateValue, ok := body["date"].(string)
	if !ok {
		dateValue = time.Now().UTC().Format(time.RFC3339)
	}
	date, err := time.Parse(time.RFC3339, dateValue)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format date harus RFC3339"})
	}

	body["_id"] = primitive.NewObjectID()
	body["description"] = strings.TrimSpace(description)
	body["type"] = transactionType
	body["amount"] = int64(amount)
	body["date"] = date
	if _, err := h.database.Collection("transactions").InsertOne(c.Context(), body); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menyimpan transaksi"})
	}
	body["id"] = body["_id"].(primitive.ObjectID).Hex()
	delete(body, "_id")
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{"data": body})
}

func (h *Handler) UpdateTransaction(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID transaksi tidak valid"})
	}
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	var body bson.M
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "JSON tidak valid"})
	}
	delete(body, "_id")
	delete(body, "id")
	if amount, ok := body["amount"].(float64); ok {
		if amount < 0 {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Amount harus berupa angka tidak negatif"})
		}
		body["amount"] = int64(amount)
	}
	if dateValue, ok := body["date"].(string); ok {
		date, err := time.Parse(time.RFC3339, dateValue)
		if err != nil {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format date harus RFC3339"})
		}
		body["date"] = date
	}

	result, err := h.database.Collection("transactions").UpdateOne(
		c.Context(),
		bson.M{"_id": id},
		bson.M{"$set": body},
	)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal memperbarui transaksi"})
	}
	if result.MatchedCount == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Transaksi tidak ditemukan"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{"updated": true}})
}

func (h *Handler) DeleteTransaction(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID transaksi tidak valid"})
	}
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	result, err := h.database.Collection("transactions").DeleteOne(c.Context(), bson.M{"_id": id})
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menghapus transaksi"})
	}
	if result.DeletedCount == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Transaksi tidak ditemukan"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{"deleted": true}})
}

func (h *Handler) CreateProject(c *fiber.Ctx) error {
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	var body bson.M
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "JSON tidak valid"})
	}
	required := []string{"title", "description"}
	for _, key := range required {
		value, ok := body[key].(string)
		if !ok || strings.TrimSpace(value) == "" {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Field proyek wajib tidak boleh kosong"})
		}
		body[key] = strings.TrimSpace(value)
	}
	status, ok := body["status"].(string)
	if !ok || (status != "planning" && status != "in-progress" && status != "completed") {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Status proyek tidak valid"})
	}
	budgetEstimated, ok := body["budgetEstimated"].(float64)
	if !ok || budgetEstimated < 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Budget estimasi tidak valid"})
	}
	budgetCollected, ok := body["budgetCollected"].(float64)
	if !ok || budgetCollected < 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Budget terkumpul tidak valid"})
	}
	if completion, ok := body["estimatedCompletion"].(string); ok {
		date, err := time.Parse(time.RFC3339, completion)
		if err != nil {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format estimatedCompletion harus RFC3339"})
		}
		body["estimatedCompletion"] = date
	}

	body["_id"] = primitive.NewObjectID()
	body["budgetEstimated"] = int64(budgetEstimated)
	body["budgetCollected"] = int64(budgetCollected)
	if _, err := h.database.Collection("projects").InsertOne(c.Context(), body); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menyimpan proyek"})
	}
	body["id"] = body["_id"].(primitive.ObjectID).Hex()
	delete(body, "_id")
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{"data": body})
}

func (h *Handler) UpdateProject(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID proyek tidak valid"})
	}
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	var body bson.M
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "JSON tidak valid"})
	}
	delete(body, "_id")
	delete(body, "id")
	if status, ok := body["status"].(string); ok &&
		status != "planning" && status != "in-progress" && status != "completed" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Status proyek tidak valid"})
	}
	for _, key := range []string{"budgetEstimated", "budgetCollected"} {
		if value, ok := body[key].(float64); ok {
			if value < 0 {
				return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Budget tidak boleh negatif"})
			}
			body[key] = int64(value)
		}
	}
	if completion, ok := body["estimatedCompletion"].(string); ok {
		date, err := time.Parse(time.RFC3339, completion)
		if err != nil {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format estimatedCompletion harus RFC3339"})
		}
		body["estimatedCompletion"] = date
	}

	result, err := h.database.Collection("projects").UpdateOne(
		c.Context(),
		bson.M{"_id": id},
		bson.M{"$set": body},
	)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal memperbarui proyek"})
	}
	if result.MatchedCount == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Proyek tidak ditemukan"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{"updated": true}})
}

func (h *Handler) DeleteProject(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID proyek tidak valid"})
	}
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	result, err := h.database.Collection("projects").DeleteOne(c.Context(), bson.M{"_id": id})
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menghapus proyek"})
	}
	if result.DeletedCount == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Proyek tidak ditemukan"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{"deleted": true}})
}

func (h *Handler) UpsertMosqueProfile(c *fiber.Ctx) error {
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	var body bson.M
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "JSON tidak valid"})
	}
	delete(body, "_id")
	delete(body, "id")

	required := []string{"name", "address", "vision", "shortHistory"}
	for _, key := range required {
		value, ok := body[key].(string)
		if !ok || strings.TrimSpace(value) == "" {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Field profil masjid wajib tidak boleh kosong"})
		}
		body[key] = strings.TrimSpace(value)
	}
	contactValue, ok := body["contact"].(map[string]interface{})
	if !ok {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Field contact wajib diisi"})
	}
	for _, key := range []string{"phone", "email", "instagram"} {
		value, ok := contactValue[key].(string)
		if !ok || strings.TrimSpace(value) == "" {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Field contact wajib tidak boleh kosong"})
		}
		contactValue[key] = strings.TrimSpace(value)
	}

	result, err := h.database.Collection("mosque_profiles").ReplaceOne(
		c.Context(),
		bson.M{},
		body,
		options.Replace().SetUpsert(true),
	)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menyimpan profil masjid"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{
		"saved":         true,
		"matchedCount":  result.MatchedCount,
		"upsertedCount": result.UpsertedCount,
	}})
}

func (h *Handler) authorize(c *fiber.Ctx) bool {
	authorization := c.Get("Authorization")
	if strings.HasPrefix(authorization, "Bearer ") {
		tokenString := strings.TrimPrefix(authorization, "Bearer ")
		token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
			if token.Method.Alg() != jwt.SigningMethodHS256.Alg() {
				return nil, errors.New("algoritma JWT tidak didukung")
			}
			return h.jwtSecret, nil
		})
		if err == nil && token.Valid {
			return true
		}
	}
	expected := "Bearer " + h.articlesAdminToken
	return h.articlesAdminToken != "" &&
		subtle.ConstantTimeCompare([]byte(authorization), []byte(expected)) == 1
}

func (h *Handler) Login(c *fiber.Ctx) error {
	var body struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "JSON tidak valid"})
	}
	body.Email = strings.TrimSpace(strings.ToLower(body.Email))
	if body.Email == "" || body.Password == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Email dan password wajib diisi"})
	}

	var user bson.M
	err := h.database.Collection("users").FindOne(c.Context(), bson.M{"email": body.Email}).Decode(&user)
	if errors.Is(err, mongo.ErrNoDocuments) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Email atau password salah"})
	}
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal memeriksa akun"})
	}

	hash, ok := user["passwordHash"].(string)
	if !ok || bcrypt.CompareHashAndPassword([]byte(hash), []byte(body.Password)) != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Email atau password salah"})
	}

	if len(h.jwtSecret) < 32 {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "JWT_SECRET belum dikonfigurasi dengan aman"})
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub":   body.Email,
		"email": body.Email,
		"role":  "admin",
		"exp":   time.Now().Add(8 * time.Hour).Unix(),
		"iat":   time.Now().Unix(),
	})
	signedToken, err := token.SignedString(h.jwtSecret)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal membuat session"})
	}

	return c.JSON(fiber.Map{"data": fiber.Map{
		"token":     signedToken,
		"expiresIn": 28800,
		"user": fiber.Map{
			"email": body.Email,
			"role":  "admin",
		},
	}})
}

func (h *Handler) Me(c *fiber.Ctx) error {
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}
	authorization := strings.TrimPrefix(c.Get("Authorization"), "Bearer ")
	token, err := jwt.Parse(authorization, func(token *jwt.Token) (interface{}, error) {
		return h.jwtSecret, nil
	})
	if err != nil || !token.Valid {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}
	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{
		"email": claims["email"],
		"role":  claims["role"],
	}})
}

func (h *Handler) CreateEvent(c *fiber.Ctx) error {
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	var body bson.M
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "JSON tidak valid"})
	}
	required := []string{"title", "date", "timeInfo", "location", "speaker", "category"}
	for _, key := range required {
		value, ok := body[key].(string)
		if !ok || strings.TrimSpace(value) == "" {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Field event wajib tidak boleh kosong"})
		}
		body[key] = strings.TrimSpace(value)
	}

	date, err := time.Parse(time.RFC3339, body["date"].(string))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format date harus RFC3339"})
	}
	body["date"] = date
	body["_id"] = primitive.NewObjectID()
	if _, err := h.database.Collection("events").InsertOne(c.Context(), body); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menyimpan event"})
	}
	body["id"] = body["_id"].(primitive.ObjectID).Hex()
	delete(body, "_id")
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{"data": body})
}

func (h *Handler) UpdateEvent(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID event tidak valid"})
	}
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	var body bson.M
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "JSON tidak valid"})
	}
	delete(body, "_id")
	delete(body, "id")
	if dateValue, ok := body["date"].(string); ok {
		date, err := time.Parse(time.RFC3339, dateValue)
		if err != nil {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format date harus RFC3339"})
		}
		body["date"] = date
	}

	result, err := h.database.Collection("events").UpdateOne(
		c.Context(),
		bson.M{"_id": id},
		bson.M{"$set": body},
	)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal memperbarui event"})
	}
	if result.MatchedCount == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Event tidak ditemukan"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{"updated": true}})
}

func (h *Handler) DeleteEvent(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID event tidak valid"})
	}
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	if !h.authorize(c) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	result, err := h.database.Collection("events").DeleteOne(c.Context(), bson.M{"_id": id})
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menghapus event"})
	}
	if result.DeletedCount == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Event tidak ditemukan"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{"deleted": true}})
}

func (h *Handler) CreateArticle(c *fiber.Ctx) error {
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	authorization := c.Get("Authorization")
	expected := "Bearer " + h.articlesAdminToken
	if subtle.ConstantTimeCompare([]byte(authorization), []byte(expected)) != 1 {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	var body bson.M
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "JSON tidak valid"})
	}
	title, _ := body["title"].(string)
	slug, _ := body["slug"].(string)
	excerpt, _ := body["excerpt"].(string)
	content, _ := body["content"].(string)
	author, _ := body["author"].(string)
	category, _ := body["category"].(string)
	if strings.TrimSpace(title) == "" || strings.TrimSpace(slug) == "" || strings.TrimSpace(excerpt) == "" ||
		strings.TrimSpace(content) == "" || strings.TrimSpace(author) == "" || strings.TrimSpace(category) == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Field artikel wajib tidak boleh kosong"})
	}

	body["_id"] = primitive.NewObjectID()
	body["title"] = strings.TrimSpace(title)
	body["slug"] = strings.TrimSpace(slug)
	body["excerpt"] = strings.TrimSpace(excerpt)
	body["content"] = strings.TrimSpace(content)
	body["content"] = h.htmlPolicy.Sanitize(strings.TrimSpace(content))
	body["author"] = strings.TrimSpace(author)
	body["category"] = strings.TrimSpace(category)
	if _, ok := body["publishedAt"]; !ok {
		body["publishedAt"] = time.Now().UTC()
	}

	if _, err := h.database.Collection("articles").InsertOne(c.Context(), body); err != nil {
		if mongo.IsDuplicateKeyError(err) {
			return c.Status(fiber.StatusConflict).JSON(fiber.Map{"error": "Slug sudah digunakan"})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menyimpan artikel"})
	}
	body["id"] = body["_id"].(primitive.ObjectID).Hex()
	delete(body, "_id")
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{"data": body})
}

func (h *Handler) UpdateArticle(c *fiber.Ctx) error {
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	authorization := c.Get("Authorization")
	expected := "Bearer " + h.articlesAdminToken
	if subtle.ConstantTimeCompare([]byte(authorization), []byte(expected)) != 1 {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	var body bson.M
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "JSON tidak valid"})
	}
	delete(body, "_id")
	delete(body, "id")
	if content, ok := body["content"].(string); ok {
		body["content"] = h.htmlPolicy.Sanitize(content)
	}

	result, err := h.database.Collection("articles").UpdateOne(
		c.Context(),
		bson.M{"slug": c.Params("slug")},
		bson.M{"$set": body},
	)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal memperbarui artikel"})
	}
	if result.MatchedCount == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Artikel tidak ditemukan"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{"updated": true}})
}

func (h *Handler) DeleteArticle(c *fiber.Ctx) error {
	if h.articlesAdminToken == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"error": "ARTICLES_ADMIN_TOKEN belum dikonfigurasi"})
	}
	authorization := c.Get("Authorization")
	expected := "Bearer " + h.articlesAdminToken
	if subtle.ConstantTimeCompare([]byte(authorization), []byte(expected)) != 1 {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Tidak terautentikasi"})
	}

	result, err := h.database.Collection("articles").DeleteOne(c.Context(), bson.M{"slug": c.Params("slug")})
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menghapus artikel"})
	}
	if result.DeletedCount == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Artikel tidak ditemukan"})
	}
	return c.JSON(fiber.Map{"data": fiber.Map{"deleted": true}})
}
