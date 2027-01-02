"use client";

import { FormEvent, useEffect, useState } from "react";
import { Building2, Save } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";
import { IMosqueProfile } from "@/types";

const emptyProfile: IMosqueProfile = {
  name: "",
  address: "",
  contact: {
    phone: "",
    email: "",
    instagram: "",
  },
  vision: "",
  shortHistory: "",
};

export default function AdminMosqueProfilePage() {
  const [form, setForm] = useState<IMosqueProfile>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const profile = await adminFetch<IMosqueProfile>("mosque-profile");
        if (!cancelled) setForm(profile);
      } catch (err) {
        if (!cancelled && !(err instanceof Error && err.message.includes("Profil masjid belum tersedia"))) {
          setError(err instanceof Error ? err.message : "Gagal memuat profil masjid");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await adminFetch("mosque-profile", {
        method: "PUT",
        body: JSON.stringify(form),
      });
      setSuccess("Profil masjid berhasil disimpan.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan profil masjid");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
          <Building2 size={24} />
        </div>
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900">Profil Masjid</h1>
          <p className="mt-1 text-slate-500">Kelola identitas dan informasi masjid.</p>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <form onSubmit={submit} className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <fieldset disabled={loading || saving} className="grid gap-6 lg:grid-cols-2">
          <label className="lg:col-span-2">
            <span className="form-label">Nama Masjid</span>
            <input
              className="form-input"
              required
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </label>

          <label className="lg:col-span-2">
            <span className="form-label">Alamat</span>
            <textarea
              className="form-input min-h-24"
              required
              value={form.address}
              onChange={(event) => setForm({ ...form, address: event.target.value })}
            />
          </label>

          <label>
            <span className="form-label">Nomor Telepon</span>
            <input
              className="form-input"
              required
              value={form.contact.phone}
              onChange={(event) =>
                setForm({
                  ...form,
                  contact: { ...form.contact, phone: event.target.value },
                })
              }
            />
          </label>

          <label>
            <span className="form-label">Email</span>
            <input
              type="email"
              className="form-input"
              required
              value={form.contact.email}
              onChange={(event) =>
                setForm({
                  ...form,
                  contact: { ...form.contact, email: event.target.value },
                })
              }
            />
          </label>

          <label className="lg:col-span-2">
            <span className="form-label">Instagram</span>
            <input
              className="form-input"
              required
              value={form.contact.instagram}
              onChange={(event) =>
                setForm({
                  ...form,
                  contact: { ...form.contact, instagram: event.target.value },
                })
              }
            />
          </label>

          <label className="lg:col-span-2">
            <span className="form-label">Visi</span>
            <textarea
              className="form-input min-h-28"
              required
              value={form.vision}
              onChange={(event) => setForm({ ...form, vision: event.target.value })}
            />
          </label>

          <label className="lg:col-span-2">
            <span className="form-label">Sejarah Singkat</span>
            <textarea
              className="form-input min-h-36"
              required
              value={form.shortHistory}
              onChange={(event) => setForm({ ...form, shortHistory: event.target.value })}
            />
          </label>
        </fieldset>

        <div className="mt-8 flex justify-end">
          <button
            type="submit"
            disabled={loading || saving}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={18} />
            {saving ? "Menyimpan..." : "Simpan Profil"}
          </button>
        </div>
      </form>
    </div>
  );
}
