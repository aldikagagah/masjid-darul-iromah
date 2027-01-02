package config

import (
	"fmt"
	"net/url"
	"os"
	"strconv"
	"strings"
)

type Config struct {
	Port               string
	MongoURI           string
	MongoDatabase      string
	FrontendOrigin     string
	ArticlesAdminToken string
	JWTSecret          string
}

func Load() Config {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	mongoURI := os.Getenv("MONGO_URI")
	if mongoURI == "" {
		mongoURI = "mongodb://127.0.0.1:27017"
	}

	database := os.Getenv("MONGO_DATABASE")
	if database == "" {
		database = "masjid_darul_iqomah"
	}

	frontendOrigin := os.Getenv("FRONTEND_ORIGIN")
	if frontendOrigin == "" {
		frontendOrigin = "http://localhost:3000"
	}

	return Config{
		Port:               port,
		MongoURI:           mongoURI,
		MongoDatabase:      database,
		FrontendOrigin:     frontendOrigin,
		ArticlesAdminToken: os.Getenv("ARTICLES_ADMIN_TOKEN"),
		JWTSecret:          os.Getenv("JWT_SECRET"),
	}
}

func (c Config) Validate() error {
	port, err := strconv.Atoi(c.Port)
	if err != nil || port < 1 || port > 65535 {
		return fmt.Errorf("PORT harus berupa angka antara 1 dan 65535")
	}

	mongoURI, err := url.Parse(c.MongoURI)
	if err != nil || mongoURI.Scheme != "mongodb" && mongoURI.Scheme != "mongodb+srv" {
		return fmt.Errorf("MONGO_URI tidak valid: gunakan skema mongodb atau mongodb+srv")
	}

	if strings.TrimSpace(c.MongoDatabase) == "" {
		return fmt.Errorf("MONGO_DATABASE wajib diisi")
	}

	frontendOrigin, err := url.Parse(c.FrontendOrigin)
	if err != nil || frontendOrigin.Host == "" || frontendOrigin.Scheme != "http" && frontendOrigin.Scheme != "https" {
		return fmt.Errorf("FRONTEND_ORIGIN harus berupa URL HTTP/HTTPS yang valid")
	}

	if strings.TrimSpace(c.ArticlesAdminToken) == "" {
		return fmt.Errorf("ARTICLES_ADMIN_TOKEN wajib diisi")
	}

	if strings.TrimSpace(c.JWTSecret) == "" {
		return fmt.Errorf("JWT_SECRET wajib diisi")
	}
	if len(c.JWTSecret) < 32 {
		return fmt.Errorf("JWT_SECRET minimal 32 karakter")
	}

	return nil
}
