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

	images := []bson.M{
		{"url": "/images/gallery/tampak-depan.jpg", "alt": "Tampak depan Masjid Darul Iqomah", "caption": "Suasana Masjid menjelang waktu Ashar"},
		{"url": "/images/gallery/kajian-mingguan.jpg", "alt": "Kajian rutin ahad pagi", "caption": "Antusiasme warga Cipari pada kajian Ahad pagi"},
		{"url": "/images/gallery/kegiatan-remaja.jpg", "alt": "Kegiatan Remaja Masjid", "caption": "Pembinaan Tahsin Quran bersama Remaja Masjid"},
		{"url": "/images/gallery/tampak-depan.jpg", "alt": "Pelayanan Zakat", "caption": "Penyerahan zakat kepada mustahik"},
		{"url": "/images/gallery/kajian-mingguan.jpg", "alt": "Buka Puasa Bersama", "caption": "Semarak buka puasa sunnah jamaah masjid"},
		{"url": "/images/gallery/kegiatan-remaja.jpg", "alt": "Kerja Bakti", "caption": "Gotong royong membersihkan area masjid"},
	}

	collection := db.Collection("gallery")
	if err := collection.Drop(ctx); err != nil {
		log.Printf("Collection gallery belum ada: %v", err)
	}
	for _, image := range images {
		if _, err := collection.UpdateOne(
			ctx,
			bson.M{"url": image["url"], "alt": image["alt"]},
			bson.M{"$set": image},
			options.Update().SetUpsert(true),
		); err != nil {
			log.Printf("Gagal seed galeri %v: %v", image["alt"], err)
		}
	}
	log.Println("Seed galeri selesai")
}
