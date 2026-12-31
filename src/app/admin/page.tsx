"use client";

import { useEffect, useState } from "react";
import { Newspaper, CalendarDays, Megaphone, Images, WalletCards, Clock3 } from "lucide-react";

type Summary = {
  articles: number;
  events: number;
  announcements: number;
  gallery: number;
  projects: number;
  prayerTimes: boolean;
};

const cards = [
  { key: "articles", label: "Artikel", icon: Newspaper, color: "bg-emerald-50 text-emerald-700" },
  { key: "events", label: "Event", icon: CalendarDays, color: "bg-blue-50 text-blue-700" },
  { key: "announcements", label: "Pengumuman", icon: Megaphone, color: "bg-amber-50 text-amber-700" },
  { key: "gallery", label: "Galeri", icon: Images, color: "bg-violet-50 text-violet-700" },
  { key: "projects", label: "Proyek", icon: WalletCards, color: "bg-cyan-50 text-cyan-700" },
] as const;

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<Summary>({
    articles: 0,
    events: 0,
    announcements: 0,
    gallery: 0,
    projects: 0,
    prayerTimes: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    const load = async () => {
      const endpoints = ["articles", "events", "announcements", "gallery", "projects", "prayer-times"];
      const results = await Promise.allSettled(
        endpoints.map((endpoint) => fetch(`${baseUrl}/${endpoint}`, { cache: "no-store" }).then((r) => r.json()))
      );
      const values = results.map((result) => result.status === "fulfilled" ? result.value.data : []);
      setSummary({
        articles: Array.isArray(values[0]) ? values[0].length : 0,
        events: Array.isArray(values[1]) ? values[1].length : 0,
        announcements: Array.isArray(values[2]) ? values[2].length : 0,
        gallery: Array.isArray(values[3]) ? values[3].length : 0,
        projects: Array.isArray(values[4]) ? values[4].length : 0,
        prayerTimes: !!values[5],
      });
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-slate-900">Ringkasan Dashboard</h1>
        <p className="mt-2 text-slate-500">Pantau konten dan data utama Masjid Darul Iqomah.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.key} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}>
                <Icon size={20} />
              </div>
              <p className="mt-5 text-sm font-semibold text-slate-500">{card.label}</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">{loading ? "..." : summary[card.key]}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Clock3 size={20} />
          </div>
          <div>
            <p className="font-semibold text-slate-900">Jadwal sholat hari ini</p>
            <p className="text-sm text-slate-500">
              {loading ? "Memeriksa data..." : summary.prayerTimes ? "Data tersedia" : "Belum tersedia"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
