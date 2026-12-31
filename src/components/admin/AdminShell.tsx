"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Newspaper,
  CalendarDays,
  Megaphone,
  Building2,
  WalletCards,
  Images,
  Clock3,
  LogOut,
  Menu,
  X,
} from "lucide-react";

const navigation = [
  { label: "Ringkasan", href: "/admin", icon: LayoutDashboard },
  { label: "Artikel", href: "/admin/articles", icon: Newspaper },
  { label: "Event", href: "/admin/events", icon: CalendarDays },
  { label: "Pengumuman", href: "/admin/announcements", icon: Megaphone },
  { label: "Profil Masjid", href: "/admin/mosque-profile", icon: Building2 },
  { label: "Kas & Proyek", href: "/admin/kas", icon: WalletCards },
  { label: "Galeri", href: "/admin/gallery", icon: Images },
  { label: "Jadwal Sholat", href: "/admin/prayer-times", icon: Clock3 },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (pathname === "/admin/login") return;
    const token = sessionStorage.getItem("admin_token");
    if (!token) {
      router.replace("/admin/login");
      return;
    }

    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Session expired");
        const payload = await response.json();
        setEmail(payload.data?.email || "Admin");
        setReady(true);
      })
      .catch(() => {
        sessionStorage.removeItem("admin_token");
        router.replace("/admin/login");
      });
  }, [pathname, router]);

  const logout = () => {
    sessionStorage.removeItem("admin_token");
    router.replace("/admin/login");
  };

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Memeriksa sesi admin...
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-slate-950 text-white transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <Link href="/admin" className="font-serif text-lg font-bold">
            Masjid Admin
          </Link>
          <button type="button" className="lg:hidden" onClick={() => setOpen(false)} aria-label="Tutup menu">
            <X size={20} />
          </button>
        </div>
        <nav className="space-y-1 p-4">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  active ? "bg-emerald-500 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="absolute inset-x-0 bottom-0 border-t border-white/10 p-4">
          <p className="truncate px-2 text-xs text-slate-400">{email}</p>
          <button
            type="button"
            onClick={logout}
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut size={18} />
            Keluar
          </button>
        </div>
      </aside>

      {open && <button type="button" className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} aria-label="Tutup navigasi" />}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
          <button type="button" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Buka menu">
            <Menu size={22} />
          </button>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Dashboard Admin</p>
            <p className="text-sm text-slate-500">Masjid Darul Iqomah</p>
          </div>
          <Link href="/" className="text-sm font-semibold text-slate-600 hover:text-emerald-700">
            Lihat website
          </Link>
        </header>
        <main className="p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
