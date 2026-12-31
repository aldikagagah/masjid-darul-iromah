# Masjid Darul Iqomah - Frontend Architecture

Proyek ini adalah implementasi *frontend architecture* untuk landing page **Masjid Darul Iqomah** menggunakan Next.js App Router, React 18+, TypeScript, dan Tailwind CSS V4. Kode ini dirancang terstruktur, *scalable*, siap produksi, dan disiapkan untuk integrasi *backend* seperti Golang Fiber + MongoDB.

## Tech Stack
*   **Framework**: Next.js 16+ (App Router)
*   **Library**: React 18+
*   **Language**: TypeScript (Strict Typing)
*   **Styling**: Tailwind CSS V4 (Utility-First, tanpa Bootstrap/jQuery)
*   **Icons**: Lucide React
*   **Utilities**: `clsx`, `tailwind-merge` (untuk konvensi *class merging* dan komponen UI dinamis)

## Rendering Strategy & SEO
*   **SSR First (Server-Side Rendering)**: Semua halaman inti dan fitur diakses menggunakan SSR di `src/app/page.tsx` sebelum *hydration* React Client. Mengizinkan *crawler* Google membaca HTML lengkap secara efisien untuk SEO.
*   **Single H1 Hierarchy**: Sesuai dengan spesifikasi SEO.
*   **Client Components (CC)**: Diisolasi khusus untuk komponen yang menggunakan *hooks* (misalnya `useState`, `useEffect`) seperti Navbar interaktif, form donasi, peringatan jam jadwal sholat dinamis, dan modal gambar (*lightbox*).

## Struktur Arsitektur Skalabel (Feature-Based)
Kode tidak ditulis dalam format komponen klasik melainkan pendekatan *Screaming Architecture/Feature-Driven*:
```text
src/
├── app/                        // App Router (Routing, ssr, metadata)
├── components/
│   ├── layout/                 // Elemen permanen UI (Navbar, Footer)
│   └── ui/                     // Atomic reusable components (Button, Card, dll)
├── data/                       // Lapisan Mocking Data (simulasi REST API)
├── features/                   // Konteks Fitur Terisolasi
│   ├── about/                  // Fitur preview profil sejarah
│   ├── announcements/          // Komponen banner dan alert pengumuman
│   ├── articles/               // Daftar artikel dan kartu konten
│   ├── donations/              // Progres donasi dan aksi transaksi
│   ├── events/                 // Kajian, tabligh akbar
│   ├── gallery/                // Album galeri foto
│   ├── hero/                   // Bagian banner utama (hero section)
│   └── prayer-times/           // Logika jadwal sholat otomatis
├── lib/                        // Kelas/Fungsi *Utility* (formatter dates)
└── types/                      // Seluruh TypeScript DTO Interfaces aplikasi
```

## Setup Mock API DTO (Data Transfer Objects)
Skema objek data sudah di-*wiring* ketat di `src/types/index.ts` sebagai simulasi tabel database MongoDB. Mock function-nya tersedia di `src/data/mockApi.ts` yang mensimulasikan komunikasi *async/fetch* ke server backend Golang:
*   `IPrayerTime` (Jadwal Sholat Harian)
*   `IEvent` (Kajian & Acara)
*   `IDonationCampaign` (Progres Penggalangan Dana)
*   `IArticle` (Berita Teks)
*   `IGalleryImage` (Foto Dokumentasi)
*   `IAnnouncement` (Banner/Pengumuman Mendesak)
*   `IMosqueProfile` (Konfigurasi Profil)

## Desain & UI/UX Eksekusi
*   **Isi Tema warna**: *Emerald Green* (`#065f46`), *Navy Blue* (`#1e3a8a`), dan aksen *Gold* (`#d97706`).
*   **Tipografi**: Menggunakan perpaduan *Playfair Display* (Serif modern elegan untuk Heading) dan *Inter* (San-serif bersih untuk paragraf/konten data).
*   **Pola Islami (Islamic Pattern)**: Komponen khusus `PatternOverlay.tsx` merender ilustrasi *geomertric SVG* secara dinamis tanpa merusak struktur dan ukuran gambar (*fully declarative*).

## Menjalankan Proyek Secara Lokal
```bash
# 1. Pastikan Anda berada di direktori frontend
cd frontend

# 2. Instal Dependensi (jika belum)
npm install

# 3. Jalankan server pengembangan
npm run dev

# 4. Melakukan kompilasi ke tahap produksi
npm run build
npm run start
```

## Persiapan Integrasi Backend (Golang Fiber)
Buka file `src/data/mockApi.ts`. Anda dapat memodifikasi fungsi internal seperti di bawah ini untuk mengambil respon nyata:

```typescript
// Ganti ini
export const getEvents = async (): Promise<IEvent[]> => {
  return [ ... ];
}

// Menjadi ini
export const getEvents = async (): Promise<IEvent[]> => {
  const response = await fetch("http://localhost:8080/api/v1/events", { next: { revalidate: 60 } }); // Call your golang endpoint
  const data = await response.json();
  return data.data;
};
```

## Integrasi Backend Artikel

Frontend kini memakai adapter artikel terpusat di `src/data/articles.ts`.

Konfigurasi:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/v1
```

Endpoint artikel yang diwajibkan:

- `GET /articles`
- response:

```json
{
  "data": [
    {
      "id": "string",
      "title": "string",
      "slug": "string",
      "excerpt": "string",
      "content": "string",
      "author": "string",
      "category": "string",
      "publishedAt": "ISO-8601 string",
      "references": []
    }
  ]
}
```

Jika URL backend tidak dikonfigurasi, frontend memakai mock artikel agar pengembangan UI tetap berjalan.
