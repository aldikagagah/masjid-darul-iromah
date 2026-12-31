"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";
import { IEvent } from "@/types";

const emptyForm = {
  title: "",
  date: new Date().toISOString().slice(0, 16),
  timeInfo: "",
  location: "",
  speaker: "",
  category: "",
};

export default function AdminEventsPage() {
  const [events, setEvents] = useState<IEvent[]>([]);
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
        const data = await adminFetch<IEvent[]>("events");
        if (!cancelled) setEvents(data);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Gagal memuat event");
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
    return events.filter((event) =>
      [event.title, event.speaker, event.location, event.category]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [events, search]);

  const load = async () => {
    setLoading(true);
    try {
      setEvents(await adminFetch<IEvent[]>("events"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat event");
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

  const openEdit = (event: IEvent) => {
    setEditingId(event.id);
    setForm({
      title: event.title,
      date: event.date.slice(0, 16),
      timeInfo: event.timeInfo,
      location: event.location,
      speaker: event.speaker,
      category: event.category,
    });
    setError("");
    setModalOpen(true);
  };

  const submit = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault();
    setSaving(true);
    setError("");
    try {
      const body = JSON.stringify({
        ...form,
        date: new Date(form.date).toISOString(),
      });
      if (editingId) {
        await adminFetch(`events/${editingId}`, { method: "PUT", body });
      } else {
        await adminFetch("events", { method: "POST", body });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan event");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (event: IEvent) => {
    if (!window.confirm(`Hapus event "${event.title}"?`)) return;
    try {
      await adminFetch(`events/${event.id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus event");
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900">Kelola Event</h1>
          <p className="mt-2 text-slate-500">Kelola kajian, kegiatan, dan agenda masjid.</p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 font-semibold text-white hover:bg-emerald-800">
          <Plus size={18} />
          Event Baru
        </button>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-4">
          <div className="flex h-11 max-w-md items-center gap-3 rounded-xl border border-slate-300 px-4">
            <Search size={18} className="text-slate-400" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari event..." className="w-full outline-none" />
          </div>
        </div>
        {error && <div className="m-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-4">Event</th>
                <th className="px-6 py-4">Waktu</th>
                <th className="px-6 py-4">Lokasi</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-500">Memuat event...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-500">Belum ada event.</td></tr>
              ) : filtered.map((event) => (
                <tr key={event.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-900">{event.title}</p>
                    <p className="mt-1 text-sm text-slate-500">{event.speaker} - {event.category}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {new Date(event.date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                    <span className="block text-xs text-slate-400">{event.timeInfo}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{event.location}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => openEdit(event)} className="rounded-lg border border-slate-200 p-2 text-blue-700 hover:bg-blue-50" aria-label={`Edit ${event.title}`}>
                        <Pencil size={17} />
                      </button>
                      <button type="button" onClick={() => remove(event)} className="rounded-lg border border-slate-200 p-2 text-red-700 hover:bg-red-50" aria-label={`Hapus ${event.title}`}>
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <h2 className="font-serif text-2xl font-bold">{editingId ? "Edit Event" : "Event Baru"}</h2>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Tutup"><X size={20} /></button>
            </div>
            <form onSubmit={submit} className="space-y-5 p-6">
              {error && <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}
              <label><span className="form-label">Judul</span><input className="form-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
              <div className="grid gap-5 sm:grid-cols-2">
                <label><span className="form-label">Tanggal & Waktu</span><input className="form-input" type="datetime-local" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
                <label><span className="form-label">Informasi Waktu</span><input className="form-input" required value={form.timeInfo} onChange={(e) => setForm({ ...form, timeInfo: e.target.value })} /></label>
                <label><span className="form-label">Pembicara</span><input className="form-input" required value={form.speaker} onChange={(e) => setForm({ ...form, speaker: e.target.value })} /></label>
                <label><span className="form-label">Kategori</span><input className="form-input" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></label>
                <label className="sm:col-span-2"><span className="form-label">Lokasi</span><input className="form-input" required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></label>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700">Batal</button>
                <button type="submit" disabled={saving} className="rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white disabled:opacity-60">{saving ? "Menyimpan..." : "Simpan Event"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
