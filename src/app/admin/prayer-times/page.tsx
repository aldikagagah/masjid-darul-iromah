"use client";

import { FormEvent, useEffect, useState } from "react";
import { Clock3, Save } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";
import { IPrayerTime } from "@/types";

const today = () => new Date().toISOString().slice(0, 10);

const emptyForm: IPrayerTime = {
  date: today(),
  hijriDate: "",
  subuh: "",
  terbit: "",
  dzuhur: "",
  ashar: "",
  maghrib: "",
  isya: "",
};

export default function AdminPrayerTimesPage() {
  const [form, setForm] = useState<IPrayerTime>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const prayer = await adminFetch<IPrayerTime>("prayer-times");
        setForm(prayer);
      } catch (err) {
        if (!(err instanceof Error && err.message.includes("belum tersedia"))) {
          setError(err instanceof Error ? err.message : "Gagal memuat jadwal sholat");
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await adminFetch("prayer-times", {
        method: "PUT",
        body: JSON.stringify(form),
      });
      setSuccess("Jadwal sholat berhasil disimpan.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan jadwal sholat");
    } finally {
      setSaving(false);
    }
  };

  const fields: Array<{ key: keyof Omit<IPrayerTime, "date" | "hijriDate">; label: string }> = [
    { key: "subuh", label: "Subuh" },
    { key: "terbit", label: "Terbit" },
    { key: "dzuhur", label: "Dzuhur" },
    { key: "ashar", label: "Ashar" },
    { key: "maghrib", label: "Maghrib" },
    { key: "isya", label: "Isya" },
  ];

  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
          <Clock3 size={24} />
        </div>
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900">Jadwal Sholat</h1>
          <p className="mt-1 text-slate-500">Kelola jadwal sholat harian masjid.</p>
        </div>
      </div>

      {error && <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {success && <div className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">{success}</div>}

      <form onSubmit={submit} className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <fieldset disabled={loading || saving} className="grid gap-5 sm:grid-cols-2">
          <label>
            <span className="form-label">Tanggal</span>
            <input
              type="date"
              className="form-input"
              required
              value={form.date}
              onChange={(event) => setForm({ ...form, date: event.target.value })}
            />
          </label>
          <label>
            <span className="form-label">Tanggal Hijriah</span>
            <input
              className="form-input"
              required
              value={form.hijriDate}
              onChange={(event) => setForm({ ...form, hijriDate: event.target.value })}
              placeholder="Contoh: 12 Rabiul Awal 1448 H"
            />
          </label>
          {fields.map(({ key, label }) => (
            <label key={key}>
              <span className="form-label">{label}</span>
              <input
                type="time"
                className="form-input"
                required
                value={form[key]}
                onChange={(event) => setForm({ ...form, [key]: event.target.value })}
              />
            </label>
          ))}
        </fieldset>
        <div className="mt-8 flex justify-end">
          <button
            type="submit"
            disabled={loading || saving}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 font-semibold text-white disabled:opacity-60"
          >
            <Save size={18} />
            {saving ? "Menyimpan..." : "Simpan Jadwal"}
          </button>
        </div>
      </form>
    </div>
  );
}
