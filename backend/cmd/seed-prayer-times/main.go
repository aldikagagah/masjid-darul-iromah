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

	today := time.Now().Format("2006-01-02")
	prayer := bson.M{
		"date":      today,
		"hijriDate": "Tanggal Hijriah belum dikonfigurasi",
		"subuh":     "04:30",
		"terbit":    "05:45",
		"dzuhur":    "11:55",
		"ashar":     "15:10",
		"maghrib":   "18:05",
		"isya":      "19:15",
	}

	_, err = db.Collection("prayer_times").ReplaceOne(
		ctx,
		bson.M{"date": today},
		prayer,
		options.Replace().SetUpsert(true),
	)
	if err != nil {
		log.Fatalf("Gagal seed jadwal sholat: %v", err)
	}
	log.Printf("Seed jadwal sholat %s selesai", today)
}
