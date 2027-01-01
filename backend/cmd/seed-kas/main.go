package main

import (
	"context"
	"log"
	"time"

	"github.com/joho/godotenv"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo/options"

	"masjid-darul-istiqomah/backend/internal/config"
	"masjid-darul-istiqomah/backend/internal/database"
)

func main() {
	_ = godotenv.Load()
	cfg := config.Load()
	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()

	db, disconnect, err := database.Connect(ctx, cfg.MongoURI, cfg.MongoDatabase)
	if err != nil {
		log.Fatalf("Gagal terhubung ke MongoDB: %v", err)
	}
	defer disconnect(context.Background())

	summary := bson.M{
		"totalBalance":   int64(125500000),
		"monthlyIncome":  int64(15400000),
		"monthlyExpense": int64(8200000),
		"lastUpdated":    time.Now().UTC(),
	}
	if _, err := db.Collection("kas_summaries").ReplaceOne(
		ctx,
		bson.M{},
		summary,
		options.Replace().SetUpsert(true),
	); err != nil {
		log.Fatalf("Gagal seed ringkasan kas: %v", err)
	}

	now := time.Now().UTC()
	transactions := []bson.M{
		{"description": "Infaq Jumat Minggu Ke-1", "type": "income", "amount": int64(4500000), "date": now.Add(-48 * time.Hour)},
		{"description": "Pembayaran Listrik & PDAM", "type": "expense", "amount": int64(1200000), "date": now.Add(-72 * time.Hour)},
		{"description": "Kafalah Ustadz Kajian Rutin", "type": "expense", "amount": int64(1500000), "date": now.Add(-120 * time.Hour)},
		{"description": "Infaq Jumat Minggu Ke-4", "type": "income", "amount": int64(3800000), "date": now.Add(-192 * time.Hour)},
		{"description": "Donasi Hamba Allah (Transfer)", "type": "income", "amount": int64(2000000), "date": now.Add(-240 * time.Hour)},
	}
	transactionCollection := db.Collection("transactions")
	if err := transactionCollection.Drop(ctx); err != nil {
		log.Printf("Collection transactions belum ada: %v", err)
	}
	for _, transaction := range transactions {
		if _, err := transactionCollection.InsertOne(ctx, transaction); err != nil {
			log.Printf("Gagal seed transaksi: %v", err)
		}
	}

	projects := []bson.M{
		{"title": "Perluasan Area Wudhu & Toilet", "description": "Pembangunan fasilitas wudhu baru kapasitas 20 orang.", "budgetEstimated": int64(85000000), "budgetCollected": int64(42500000), "status": "in-progress", "estimatedCompletion": now.Add(1440 * time.Hour)},
		{"title": "Pengadaan Karpet Shaf Baru", "description": "Penggantian karpet shaf jamaah.", "budgetEstimated": int64(35000000), "budgetCollected": int64(35000000), "status": "completed"},
		{"title": "Pemasangan Kanopi Halaman", "description": "Pemasangan kanopi untuk melindungi jamaah.", "budgetEstimated": int64(55000000), "budgetCollected": int64(12000000), "status": "planning"},
	}
	projectCollection := db.Collection("projects")
	if err := projectCollection.Drop(ctx); err != nil {
		log.Printf("Collection projects belum ada: %v", err)
	}
	for _, project := range projects {
		if _, err := projectCollection.InsertOne(ctx, project); err != nil {
			log.Printf("Gagal seed proyek: %v", err)
		}
	}

	log.Println("Seed kas, transaksi, dan proyek selesai")
}
