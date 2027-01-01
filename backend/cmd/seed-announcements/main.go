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

	announcement := bson.M{
		"message":  "Sholat Jumat minggu ini akan diisi oleh penceramah tamu: KH. Fakhruddin dari Cilacap Kota.",
		"linkText": "Lihat Jadwal Khatib",
		"linkUrl":  "#",
		"type":     "info",
	}

	_, err = db.Collection("announcements").UpdateOne(
		ctx,
		bson.M{"message": announcement["message"]},
		bson.M{"$set": announcement},
		options.Update().SetUpsert(true),
	)
	if err != nil {
		log.Fatalf("Gagal seed pengumuman: %v", err)
	}
	log.Println("Seed pengumuman selesai")
}
