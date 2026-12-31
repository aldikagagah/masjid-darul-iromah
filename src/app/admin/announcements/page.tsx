"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Megaphone, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";
import { IAnnouncement } from "@/types";

const emptyForm = { message: "", linkText: "", linkUrl: "", type: "info" as IAnnouncement["type"] };

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState<IAnnouncement[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await adminFetch<IAnnouncement[]>("announcements");
        if (!cancelled) setItems(data);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Gagal memuat pengumuman");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.toLowerCase();
    return items.filter((item) => [item.message, item.type].join(" ").toLowerCase().includes(query));
  }, [items, search]);

  const load = async () => {
    setLoading(true);
    try {
      setItems(await adminFetch<IAnnouncement[]>("announcements"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat pengumuman");
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditingId("");
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (item: IAnnouncement) => {
    setEditingId(item.id);
    setForm({
      message: item.message,
      linkText: item.linkText || "",
      linkUrl: item.linkUrl || "",
      type: item.type,
    });
    setError("");
    setModalOpen(true);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const body = JSON.stringify(form);
      if (editingId) {
        await adminFetch(`announcements/${editingId}`, { method: "PUT", body });
      } else {
        await adminFetch("announcements", { method: "POST", body });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan pengumuman");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item: IAnnouncement) => {
    if (!window.confirm("Hapus pengumuman ini?")) return;
    try {
      await adminFetch(`announcements/${item.id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus pengumuman");
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900">Kelola Pengumuman</h1>
          <p className="mt-2 text-slate-500">Tampilkan pesan penting pada halaman publik.</p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 font-semibold text-white hover:bg-emerald-800">
          <Plus size={18} />
          Pengumuman Baru
        </button>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-4">
          <div className="flex h-11 max-w-md items-center gap-3 rounded-xl border border-slate-300 px-4">
            <Search size={18} className="text-slate-400" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari pengumuman..." className="w-full outline-none" />
          </div>
        </div>
        {error && <div className="m-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}
        <div className="divide-y divide-slate-100">
          {loading ? (
            <p className="px-6 py-10 text-center text-slate-500">Memuat pengumuman...</p>
          ) : filtered.length === 0 ? (
            <p className="px-6 py-10 text-center text-slate-500">Belum ada pengumuman.</p>
          ) : filtered.map((item) => (
            <div key={item.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Megaphone size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">{item.message}</p>
                <p className="mt-1 text-sm capitalize text-slate-500">{item.type} {item.linkText ? `- ${item.linkText}` : ""}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => openEdit(item)} className="rounded-lg border border-slate-200 p-2 text-blue-700 hover:bg-blue-50" aria-label="Edit pengumuman">
                  <Pencil size={17} />
                </button>
                <button type="button" onClick={() => remove(item)} className="rounded-lg border border-slate-200 p-2 text-red-700 hover:bg-red-50" aria-label="Hapus pengumuman">
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="font-serif text-2xl font-bold">{editingId ? "Edit Pengumuman" : "Pengumuman Baru"}</h2>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Tutup"><X size={20} /></button>
            </div>
            <form onSubmit={submit} className="space-y-5 p-6">
              {error && <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}
              <label><span className="form-label">Pesan</span><textarea className="form-input min-h-28" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
              <label><span className="form-label">Jenis</span><select className="form-input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as IAnnouncement["type"] })}><option value="info">Info</option><option value="warning">Peringatan</option><option value="urgent">Urgent</option></select></label>
              <div className="grid gap-5 sm:grid-cols-2">
                <label><span className="form-label">Teks Link</span><input className="form-input" value={form.linkText} onChange={(e) => setForm({ ...form, linkText: e.target.value })} /></label>
                <label><span className="form-label">URL Link</span><input className="form-input" value={form.linkUrl} onChange={(e) => setForm({ ...form, linkUrl: e.target.value })} /></label>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700">Batal</button>
                <button type="submit" disabled={saving} className="rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white disabled:opacity-60">{saving ? "Menyimpan..." : "Simpan"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
