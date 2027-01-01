package config

import (
	"os"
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
