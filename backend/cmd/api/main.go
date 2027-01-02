package main

import (
	"context"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/gofiber/fiber/v2/middleware/recover"
	"github.com/joho/godotenv"

	"masjid-darul-istiqomah/backend/internal/config"
	"masjid-darul-istiqomah/backend/internal/database"
	"masjid-darul-istiqomah/backend/internal/handlers"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("File .env tidak ditemukan; memakai environment sistem")
	}

	cfg := config.Load()
	if err := cfg.Validate(); err != nil {
		log.Fatalf("Konfigurasi backend tidak valid: %v", err)
	}

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	database, disconnect, err := database.Connect(ctx, cfg.MongoURI, cfg.MongoDatabase)
	if err != nil {
		log.Fatalf("Gagal terhubung ke MongoDB: %v", err)
	}
	defer disconnect(context.Background())

	app := fiber.New(fiber.Config{
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 10 * time.Second,
	})
	app.Use(recover.New())
	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: cfg.FrontendOrigin,
		AllowMethods: "GET,POST,PUT,DELETE,OPTIONS",
		AllowHeaders: "Authorization,Content-Type",
	}))
	app.Static("/uploads", "./public/uploads")

	handler := handlers.New(database, cfg.ArticlesAdminToken, cfg.JWTSecret)
	api := app.Group("/api/v1")
	api.Get("/health", handler.Health)
	api.Post("/auth/login", handler.Login)
	api.Get("/auth/me", handler.Me)
	api.Get("/articles", func(c *fiber.Ctx) error {
		return handler.List(c, "articles")
	})
	api.Get("/articles/:slug", handler.ArticleBySlug)
	api.Post("/articles", handler.CreateArticle)
	api.Put("/articles/:slug", handler.UpdateArticle)
	api.Delete("/articles/:slug", handler.DeleteArticle)
	api.Get("/events", func(c *fiber.Ctx) error {
		return handler.List(c, "events")
	})
	api.Get("/events/:id", handler.EventByID)
	api.Post("/events", handler.CreateEvent)
	api.Put("/events/:id", handler.UpdateEvent)
	api.Delete("/events/:id", handler.DeleteEvent)
	api.Get("/announcements", func(c *fiber.Ctx) error {
		return handler.List(c, "announcements")
	})
	api.Get("/announcements/:id", handler.AnnouncementByID)
	api.Post("/announcements", handler.CreateAnnouncement)
	api.Put("/announcements/:id", handler.UpdateAnnouncement)
	api.Delete("/announcements/:id", handler.DeleteAnnouncement)
	api.Get("/kas/summary", handler.KasSummary)
	api.Get("/kas/transactions", handler.ListTransactions)
	api.Get("/projects", handler.ListProjects)
	api.Put("/kas/summary", handler.UpsertKasSummary)
	api.Post("/kas/transactions", handler.CreateTransaction)
	api.Put("/kas/transactions/:id", handler.UpdateTransaction)
	api.Delete("/kas/transactions/:id", handler.DeleteTransaction)
	api.Post("/projects", handler.CreateProject)
	api.Put("/projects/:id", handler.UpdateProject)
	api.Delete("/projects/:id", handler.DeleteProject)
	api.Get("/gallery", func(c *fiber.Ctx) error {
		return handler.List(c, "gallery")
	})
	api.Get("/gallery/:id", handler.GalleryByID)
	api.Post("/gallery", handler.CreateGalleryImage)
	api.Put("/gallery/:id", handler.UpdateGalleryImage)
	api.Delete("/gallery/:id", handler.DeleteGalleryImage)
	api.Post("/gallery/upload", handler.UploadGalleryImage)
	api.Get("/prayer-times", handler.PrayerTimesByDate)
	api.Get("/prayer-times/:date", handler.PrayerTimesByDate)
	api.Put("/prayer-times", handler.UpsertPrayerTimes)
	api.Get("/mosque-profile", func(c *fiber.Ctx) error {
		return handler.MosqueProfile(c)
	})
	api.Put("/mosque-profile", handler.UpsertMosqueProfile)

	signals := make(chan os.Signal, 1)
	signal.Notify(signals, os.Interrupt, syscall.SIGTERM)
	go func() {
		<-signals
		if err := app.Shutdown(); err != nil {
			log.Printf("Shutdown error: %v", err)
		}
	}()

	log.Printf("Backend berjalan pada port %s", cfg.Port)
	if err := app.Listen(":" + cfg.Port); err != nil {
		log.Fatalf("Backend berhenti: %v", err)
	}
}
