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

type eventSeed struct {
	Title    string    `bson:"title"`
	Date     time.Time `bson:"date"`
	TimeInfo string    `bson:"timeInfo"`
	Location string    `bson:"location"`
	Speaker  string    `bson:"speaker"`
	Category string    `bson:"category"`
}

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

	collection := db.Collection("events")
	now := time.Now().UTC()
	events := []eventSeed{
		{
			Title:    "Tafsir Al-Qur'an Surat Al-Kahfi",
			Date:     now.Add(24 * time.Hour),
			TimeInfo: "Ba'da Maghrib - Selesai",
			Location: "Ruang Utama Masjid Darul Iqomah",
			Speaker:  "Ustadz H. Ahmad Abdullah",
			Category: "Kajian Rutin",
		},
		{
			Title:    "Kajian Fiqih Muamalah Kontemporer",
			Date:     now.Add(48 * time.Hour),
			TimeInfo: "09:00 - 11:00 WIB",
			Location: "Aula Serbaguna Masjid",
			Speaker:  "Ustadz Dr. Budi Santoso",
			Category: "Pendidikan",
		},
	}

	for _, event := range events {
		filter := bson.M{"title": event.Title}
		update := bson.M{"$set": event}
		if _, err := collection.UpdateOne(ctx, filter, update, options.Update().SetUpsert(true)); err != nil {
			log.Printf("Gagal seed event %s: %v", event.Title, err)
		}
	}
	log.Println("Seed event selesai")
}
