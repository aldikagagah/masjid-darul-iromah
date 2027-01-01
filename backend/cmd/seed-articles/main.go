package main

import (
	"context"
	"log"
	"time"

	"github.com/joho/godotenv"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"

	"masjid-darul-istiqomah/backend/internal/config"
	"masjid-darul-istiqomah/backend/internal/database"
)

type articleSeed struct {
	Title       string      `bson:"title"`
	Slug        string      `bson:"slug"`
	Excerpt     string      `bson:"excerpt"`
	Content     string      `bson:"content"`
	Author      string      `bson:"author"`
	Category    string      `bson:"category"`
	PublishedAt time.Time   `bson:"publishedAt"`
	References  []reference `bson:"references,omitempty"`
}

type reference struct {
	Title string `bson:"title"`
	URL   string `bson:"url"`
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

	collection := db.Collection("articles")
	index := mongo.IndexModel{
		Keys:    bson.D{{Key: "slug", Value: 1}},
		Options: options.Index().SetUnique(true),
	}
	if _, err := collection.Indexes().CreateOne(ctx, index); err != nil {
		log.Fatalf("Gagal membuat unique index artikel: %v", err)
	}

	articles := []articleSeed{
		{
			Title:       "Menjaga Amanah dalam Kehidupan Bermasyarakat",
			Slug:        "khutbah-jumat-menjaga-amanah",
			Excerpt:     "Amanah bukan hanya urusan jabatan atau harta, tetapi setiap tanggung jawab yang kita pikul.",
			Content:     "<h2>Makna Amanah</h2><p>Amanah berarti dapat dipercaya dalam menjalankan tanggung jawab.</p>",
			Author:      "Tim Redaksi DKM",
			Category:    "Khutbah Jumat",
			PublishedAt: time.Now().UTC().Add(-48 * time.Hour),
		},
		{
			Title:       "Adab dan Tata Krama Memasuki Masjid",
			Slug:        "adab-masuk-masjid",
			Excerpt:     "Ketahui adab memasuki masjid dari membaca doa hingga menjaga ketertiban.",
			Content:     "<h2>Masuk Masjid dengan Adab</h2><p>Masjid adalah rumah Allah yang perlu dijaga kesuciannya.</p>",
			Author:      "Ust. Abdullah",
			Category:    "Adab Islam",
			PublishedAt: time.Now().UTC().Add(-120 * time.Hour),
		},
		{
			Title:       "Sejarah Singkat Perkembangan Islam di Cipari",
			Slug:        "sejarah-perkembangan-islam-cipari",
			Excerpt:     "Mengenal sejarah dan tokoh penyebar Islam di kawasan Cipari.",
			Content:     "<h2>Catatan Sejarah Lokal</h2><p>Artikel ini perlu diselaraskan dengan arsip masyarakat Cipari.</p>",
			Author:      "Tim Sejarah DKM",
			Category:    "Sejarah",
			PublishedAt: time.Now().UTC().Add(-240 * time.Hour),
		},
		{
			Title:       "Memahami Esensi dan Keutamaan Zakat Harta",
			Slug:        "pentingnya-zakat",
			Excerpt:     "Zakat menghubungkan yang berlebih dengan yang membutuhkan.",
			Content:     "<h2>Zakat sebagai Sistem Kepedulian</h2><p>Zakat adalah kewajiban bagi muslim yang memenuhi syarat.</p>",
			Author:      "Ust. Budi Santoso",
			Category:    "Fiqih Zakat",
			PublishedAt: time.Now().UTC().Add(-360 * time.Hour),
		},
		{
			Title:       "Tantangan Mendidik Anak Ala Nabi di Era Digital",
			Slug:        "mendidik-anak-di-era-digital",
			Excerpt:     "Pendampingan digital perlu menggabungkan teladan, komunikasi, dan aturan.",
			Content:     "<h2>Pendampingan Lebih Penting daripada Larangan</h2><p>Gawai memberi akses luas pada informasi dan hiburan.</p>",
			Author:      "Hj. Siti Aminah",
			Category:    "Keluarga",
			PublishedAt: time.Now().UTC().Add(-480 * time.Hour),
		},
		{
			Title:       "5 Persiapan Utama Menyambut Bulan Suci Ramadhan",
			Slug:        "persiapan-menyambut-ramadhan",
			Excerpt:     "Persiapkan jiwa dan raga untuk meraih kemuliaan Ramadhan.",
			Content:     "<h2>Menata Niat</h2><p>Mulai dengan niat menjadikan Ramadhan sebagai waktu memperbaiki ibadah.</p>",
			Author:      "Tim Redaksi DKM",
			Category:    "Spiritual",
			PublishedAt: time.Now().UTC().Add(-600 * time.Hour),
		},
	}

	inserted := 0
	for _, article := range articles {
		result, err := collection.UpdateOne(
			ctx,
			bson.M{"slug": article.Slug},
			bson.M{"$set": article},
			options.Update().SetUpsert(true),
		)
		if err != nil {
			log.Printf("Gagal seed artikel %s: %v", article.Slug, err)
			continue
		}
		if result.UpsertedCount > 0 {
			inserted++
		}
	}

	log.Printf("Seed artikel selesai: %d artikel baru", inserted)
}
