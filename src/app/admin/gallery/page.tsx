"use client";

import { FormEvent, useEffect, useState } from "react";
import { Images, Plus, Trash2, Upload } from "lucide-react";
import { adminFetch, getAdminToken } from "@/lib/adminApi";
import { uploadGalleryImage } from "@/data/galleryApi";
import { IGalleryImage } from "@/types";

export default function AdminGalleryPage() {
  const [images, setImages] = useState<IGalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState("");
  const [caption, setCaption] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      setImages(await adminFetch<IGalleryImage[]>("gallery"));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat galeri");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      setError("Pilih file gambar terlebih dahulu.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const uploaded = await uploadGalleryImage(file, getAdminToken());
      await adminFetch("gallery", {
        method: "POST",
        body: JSON.stringify({
          url: uploaded.url,
          alt,
          caption,
        }),
      });
      setModalOpen(false);
      setFile(null);
      setAlt("");
      setCaption("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menambahkan gambar");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item: IGalleryImage) => {
    if (!window.confirm("Hapus gambar ini dari galeri?")) return;
    try {
      await adminFetch(`gallery/${item.id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus gambar");
    }
  };

  const imageUrl = (url: string) =>
    url.startsWith("http") ? url : `http://127.0.0.1:8081${url}`;

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <Images size={24} />
          </div>
          <div>
            <h1 className="font-serif text-3xl font-bold text-slate-900">Galeri Masjid</h1>
            <p className="mt-1 text-slate-500">Kelola foto kegiatan dan dokumentasi masjid.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 font-semibold text-white"
        >
          <Plus size={18} /> Tambah Gambar
        </button>
      </div>

      {error && <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <p className="py-10 text-center text-slate-500 sm:col-span-2 lg:col-span-3">Memuat galeri...</p>
        ) : images.length === 0 ? (
          <p className="py-10 text-center text-slate-500 sm:col-span-2 lg:col-span-3">Belum ada gambar.</p>
        ) : images.map((item) => (
          <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="aspect-video bg-slate-100">
              <img src={imageUrl(item.url)} alt={item.alt} className="h-full w-full object-cover" />
            </div>
            <div className="p-4">
              <p className="font-semibold text-slate-900">{item.alt}</p>
              {item.caption && <p className="mt-1 text-sm text-slate-500">{item.caption}</p>}
              <button type="button" onClick={() => remove(item)} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-red-700">
                <Trash2 size={16} /> Hapus
              </button>
            </div>
          </article>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="font-serif text-2xl font-bold">Tambah Gambar</h2>
            <form onSubmit={submit} className="mt-5 space-y-4">
              <label className="block">
                <span className="form-label">File Gambar</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  required
                  className="form-input"
                  onChange={(event) => setFile(event.target.files?.[0] || null)}
                />
              </label>
              <label className="block">
                <span className="form-label">Alt Text</span>
                <input className="form-input" required value={alt} onChange={(event) => setAlt(event.target.value)} />
              </label>
              <label className="block">
                <span className="form-label">Caption</span>
                <textarea className="form-input" value={caption} onChange={(event) => setCaption(event.target.value)} />
              </label>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-5 py-3">Batal</button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white disabled:opacity-60">
                  {saving ? <Upload size={18} /> : <Upload size={18} />} {saving ? "Mengunggah..." : "Unggah"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
