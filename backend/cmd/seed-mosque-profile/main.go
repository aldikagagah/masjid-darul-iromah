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

	profile := bson.M{
		"name":    "Masjid Darul Iqomah",
		"address": "Jl. Cisorah, RT 09 RW 01, Cipari, Cilacap",
		"contact": bson.M{
			"phone":     "+62 812-3456-7890",
			"email":     "info@daruliqomahcipari.or.id",
			"instagram": "@daruliqomah.cipari",
		},
		"vision":       "Menjadi pusat ibadah dan pembinaan umat Islam yang rahmatan lil 'alamin di kawasan Cipari dan sekitarnya.",
		"shortHistory": "Didirikan secara swadaya oleh masyarakat lingkungan Cisorah pada tahun 1990 sebagai musholla kecil, kemudian berkembang dan dipugar menjadi masjid jami yang representatif pada tahun 2005.",
	}

	_, err = db.Collection("mosque_profiles").ReplaceOne(
		ctx,
		bson.M{},
		profile,
		options.Replace().SetUpsert(true),
	)
	if err != nil {
		log.Fatalf("Gagal seed profil masjid: %v", err)
	}
	log.Println("Seed profil masjid selesai")
}
