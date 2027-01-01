package main

import (
	"context"
	"log"
	"os"
	"strings"
	"time"

	"github.com/joho/godotenv"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo/options"
	"golang.org/x/crypto/bcrypt"

	"masjid-darul-istiqomah/backend/internal/config"
	"masjid-darul-istiqomah/backend/internal/database"
)

func main() {
	_ = godotenv.Load()
	cfg := config.Load()
	email := strings.TrimSpace(strings.ToLower(os.Getenv("ADMIN_EMAIL")))
	password := os.Getenv("ADMIN_PASSWORD")
	if email == "" || password == "" {
		log.Fatal("ADMIN_EMAIL dan ADMIN_PASSWORD wajib diisi")
	}
	if len(password) < 10 {
		log.Fatal("ADMIN_PASSWORD minimal 10 karakter")
	}

	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()
	db, disconnect, err := database.Connect(ctx, cfg.MongoURI, cfg.MongoDatabase)
	if err != nil {
		log.Fatalf("Gagal terhubung ke MongoDB: %v", err)
	}
	defer disconnect(context.Background())

	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		log.Fatalf("Gagal membuat password hash: %v", err)
	}
	user := bson.M{
		"email":        email,
		"passwordHash": string(hash),
		"role":         "admin",
		"updatedAt":    time.Now().UTC(),
	}
	_, err = db.Collection("users").UpdateOne(
		ctx,
		bson.M{"email": email},
		bson.M{"$set": user},
		options.Update().SetUpsert(true),
	)
	if err != nil {
		log.Fatalf("Gagal seed admin: %v", err)
	}
	log.Printf("Admin %s berhasil disiapkan", email)
}
