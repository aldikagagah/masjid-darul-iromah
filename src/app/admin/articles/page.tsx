"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Eye, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";
import { IArticle } from "@/types";

const emptyForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  author: "",
  category: "",
  publishedAt: new Date().toISOString().slice(0, 16),
};

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<IArticle[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState("");
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setArticles(await adminFetch<IArticle[]>("articles"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat artikel");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const initialLoad = async () => {
      setLoading(true);
      try {
        const data = await adminFetch<IArticle[]>("articles");
        if (!cancelled) setArticles(data);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Gagal memuat artikel");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    initialLoad();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.toLowerCase();
    return articles.filter((article) =>
      [article.title, article.author, article.category]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [articles, search]);

  const openCreate = () => {
    setEditingSlug("");
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (article: IArticle) => {
    setEditingSlug(article.slug);
    setForm({
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content: article.content,
      author: article.author,
      category: article.category,
      publishedAt: article.publishedAt.slice(0, 16),
    });
    setError("");
    setModalOpen(true);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const publishedAt = new Date(form.publishedAt).toISOString();
      if (editingSlug) {
        await adminFetch<IArticle>(`articles/${encodeURIComponent(editingSlug)}`, {
          method: "PUT",
          body: JSON.stringify({ ...form, publishedAt }),
        });
      } else {
        await adminFetch<IArticle>("articles", {
          method: "POST",
          body: JSON.stringify({ ...form, publishedAt }),
        });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan artikel");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (article: IArticle) => {
    if (!window.confirm(`Hapus artikel "${article.title}"?`)) return;
    setError("");
    try {
      await adminFetch(`articles/${encodeURIComponent(article.slug)}`, {
        method: "DELETE",
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus artikel");
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900">Kelola Artikel</h1>
          <p className="mt-2 text-slate-500">Tambah, ubah, preview, dan hapus artikel masjid.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 font-semibold text-white hover:bg-emerald-800"
        >
          <Plus size={18} />
          Artikel Baru
        </button>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-4">
          <div className="flex h-11 max-w-md items-center gap-3 rounded-xl border border-slate-300 px-4">
            <Search size={18} className="text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari judul, penulis, atau kategori..."
              className="w-full outline-none"
            />
          </div>
        </div>

        {error && <div className="m-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-4">Artikel</th>
                <th className="px-6 py-4">Kategori</th>
                <th className="px-6 py-4">Tanggal</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-500">Memuat artikel...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-500">Belum ada artikel.</td></tr>
              ) : filtered.map((article) => (
                <tr key={article.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-900">{article.title}</p>
                    <p className="mt-1 text-sm text-slate-500">{article.author}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{article.category}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {new Date(article.publishedAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/artikel/${article.slug}`}
                        target="_blank"
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                        aria-label={`Preview ${article.title}`}
                      >
                        <Eye size={17} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEdit(article)}
                        className="rounded-lg border border-slate-200 p-2 text-blue-700 hover:bg-blue-50"
                        aria-label={`Edit ${article.title}`}
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(article)}
                        className="rounded-lg border border-slate-200 p-2 text-red-700 hover:bg-red-50"
                        aria-label={`Hapus ${article.title}`}
                      >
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
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <h2 className="font-serif text-2xl font-bold">{editingSlug ? "Edit Artikel" : "Artikel Baru"}</h2>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Tutup">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={submit} className="space-y-5 p-6">
              {error && <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="sm:col-span-2">
                  <span className="form-label">Judul</span>
                  <input className="form-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                </label>
                <label>
                  <span className="form-label">Slug</span>
                  <input className="form-input" required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
                </label>
                <label>
                  <span className="form-label">Kategori</span>
                  <input className="form-input" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                </label>
                <label>
                  <span className="form-label">Penulis</span>
                  <input className="form-input" required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
                </label>
                <label>
                  <span className="form-label">Tanggal Publikasi</span>
                  <input className="form-input" type="datetime-local" required value={form.publishedAt} onChange={(e) => setForm({ ...form, publishedAt: e.target.value })} />
                </label>
                <label className="sm:col-span-2">
                  <span className="form-label">Ringkasan</span>
                  <textarea className="form-input min-h-24" required value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
                </label>
                <label className="sm:col-span-2">
                  <span className="form-label">Konten HTML</span>
                  <textarea className="form-input min-h-48 font-mono text-sm" required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
                </label>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700">
                  Batal
                </button>
                <button type="submit" disabled={saving} className="rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white disabled:opacity-60">
                  {saving ? "Menyimpan..." : "Simpan Artikel"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
