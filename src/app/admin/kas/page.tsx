"use client";

import { FormEvent, useEffect, useState } from "react";
import { Plus, Save, Trash2, WalletCards } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";
import { IPlannedProject, ITransaction } from "@/types";

type KasSummaryForm = {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
};

const emptySummary: KasSummaryForm = {
  totalBalance: 0,
  monthlyIncome: 0,
  monthlyExpense: 0,
};

const emptyTransaction = {
  description: "",
  type: "income" as ITransaction["type"],
  amount: 0,
  date: new Date().toISOString(),
};

const emptyProject = {
  title: "",
  description: "",
  budgetEstimated: 0,
  budgetCollected: 0,
  status: "planning" as IPlannedProject["status"],
  estimatedCompletion: "",
};

export default function AdminKasPage() {
  const [summary, setSummary] = useState<KasSummaryForm>(emptySummary);
  const [transactions, setTransactions] = useState<ITransaction[]>([]);
  const [projects, setProjects] = useState<IPlannedProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [modal, setModal] = useState<"transaction" | "project" | null>(null);
  const [transactionForm, setTransactionForm] = useState(emptyTransaction);
  const [projectForm, setProjectForm] = useState(emptyProject);

  const load = async () => {
    setLoading(true);
    try {
      const [summaryData, transactionData, projectData] = await Promise.all([
        adminFetch<KasSummaryForm & { lastUpdated: string }>("kas/summary"),
        adminFetch<ITransaction[]>("kas/transactions"),
        adminFetch<IPlannedProject[]>("projects"),
      ]);
      setSummary({
        totalBalance: summaryData.totalBalance,
        monthlyIncome: summaryData.monthlyIncome,
        monthlyExpense: summaryData.monthlyExpense,
      });
      setTransactions(transactionData);
      setProjects(projectData);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data kas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveSummary = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await adminFetch("kas/summary", {
        method: "PUT",
        body: JSON.stringify(summary),
      });
      setSuccess("Ringkasan kas berhasil disimpan.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan ringkasan kas");
    } finally {
      setSaving(false);
    }
  };

  const saveTransaction = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await adminFetch("kas/transactions", {
        method: "POST",
        body: JSON.stringify(transactionForm),
      });
      setModal(null);
      setTransactionForm(emptyTransaction);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan transaksi");
    } finally {
      setSaving(false);
    }
  };

  const saveProject = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await adminFetch("projects", {
        method: "POST",
        body: JSON.stringify({
          ...projectForm,
          estimatedCompletion: projectForm.estimatedCompletion || undefined,
        }),
      });
      setModal(null);
      setProjectForm(emptyProject);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan proyek");
    } finally {
      setSaving(false);
    }
  };

  const removeTransaction = async (id: string) => {
    if (!window.confirm("Hapus transaksi ini?")) return;
    await adminFetch(`kas/transactions/${id}`, { method: "DELETE" });
    await load();
  };

  const removeProject = async (id: string) => {
    if (!window.confirm("Hapus proyek ini?")) return;
    await adminFetch(`projects/${id}`, { method: "DELETE" });
    await load();
  };

  const formatMoney = (value: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
          <WalletCards size={24} />
        </div>
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900">Kas & Proyek</h1>
          <p className="mt-1 text-slate-500">Kelola ringkasan kas, transaksi, dan proyek masjid.</p>
        </div>
      </div>

      {error && <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {success && <div className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">{success}</div>}

      <form onSubmit={saveSummary} className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-serif text-xl font-bold">Ringkasan Kas</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {([
            ["totalBalance", "Saldo Total"],
            ["monthlyIncome", "Pemasukan Bulan Ini"],
            ["monthlyExpense", "Pengeluaran Bulan Ini"],
          ] as const).map(([key, label]) => (
            <label key={key}>
              <span className="form-label">{label}</span>
              <input
                type="number"
                min="0"
                className="form-input"
                required
                value={summary[key]}
                onChange={(event) => setSummary({ ...summary, [key]: Number(event.target.value) })}
              />
            </label>
          ))}
        </div>
        <div className="mt-5 flex justify-end">
          <button type="submit" disabled={saving || loading} className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 font-semibold text-white disabled:opacity-60">
            <Save size={18} /> Simpan Ringkasan
          </button>
        </div>
      </form>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold">Transaksi</h2>
          <button type="button" onClick={() => setModal("transaction")} className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white">
            <Plus size={17} /> Tambah
          </button>
        </div>
        <div className="mt-5 divide-y divide-slate-100">
          {loading ? <p className="py-8 text-center text-slate-500">Memuat...</p> : transactions.length === 0 ? <p className="py-8 text-center text-slate-500">Belum ada transaksi.</p> : transactions.map((item) => (
            <div key={item.id} className="flex items-center gap-4 py-4">
              <div className="flex-1">
                <p className="font-semibold">{item.description}</p>
                <p className="text-sm text-slate-500">{item.type === "income" ? "Pemasukan" : "Pengeluaran"} - {new Date(item.date).toLocaleDateString("id-ID")}</p>
              </div>
              <strong className={item.type === "income" ? "text-emerald-700" : "text-red-700"}>{item.type === "income" ? "+" : "-"} {formatMoney(item.amount)}</strong>
              <button type="button" onClick={() => removeTransaction(item.id)} aria-label="Hapus transaksi" className="text-red-600"><Trash2 size={18} /></button>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold">Proyek</h2>
          <button type="button" onClick={() => setModal("project")} className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white">
            <Plus size={17} /> Tambah
          </button>
        </div>
        <div className="mt-5 divide-y divide-slate-100">
          {projects.length === 0 ? <p className="py-8 text-center text-slate-500">Belum ada proyek.</p> : projects.map((item) => (
            <div key={item.id} className="flex items-center gap-4 py-4">
              <div className="flex-1">
                <p className="font-semibold">{item.title}</p>
                <p className="text-sm text-slate-500">{item.description}</p>
                <p className="mt-1 text-sm">{formatMoney(item.budgetCollected)} / {formatMoney(item.budgetEstimated)} - {item.status}</p>
              </div>
              <button type="button" onClick={() => removeProject(item.id)} aria-label="Hapus proyek" className="text-red-600"><Trash2 size={18} /></button>
            </div>
          ))}
        </div>
      </section>

      {modal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="font-serif text-2xl font-bold">{modal === "transaction" ? "Tambah Transaksi" : "Tambah Proyek"}</h2>
            {modal === "transaction" ? (
              <form onSubmit={saveTransaction} className="mt-5 space-y-4">
                <label><span className="form-label">Deskripsi</span><input className="form-input" required value={transactionForm.description} onChange={(e) => setTransactionForm({ ...transactionForm, description: e.target.value })} /></label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label><span className="form-label">Jenis</span><select className="form-input" value={transactionForm.type} onChange={(e) => setTransactionForm({ ...transactionForm, type: e.target.value as ITransaction["type"] })}><option value="income">Pemasukan</option><option value="expense">Pengeluaran</option></select></label>
                  <label><span className="form-label">Jumlah</span><input type="number" min="0" className="form-input" required value={transactionForm.amount} onChange={(e) => setTransactionForm({ ...transactionForm, amount: Number(e.target.value) })} /></label>
                </div>
                <div className="flex justify-end gap-3"><button type="button" onClick={() => setModal(null)} className="rounded-xl border px-5 py-3">Batal</button><button type="submit" disabled={saving} className="rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white">Simpan</button></div>
              </form>
            ) : (
              <form onSubmit={saveProject} className="mt-5 space-y-4">
                <label><span className="form-label">Nama Proyek</span><input className="form-input" required value={projectForm.title} onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })} /></label>
                <label><span className="form-label">Deskripsi</span><textarea className="form-input" required value={projectForm.description} onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })} /></label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label><span className="form-label">Budget</span><input type="number" min="0" className="form-input" required value={projectForm.budgetEstimated} onChange={(e) => setProjectForm({ ...projectForm, budgetEstimated: Number(e.target.value) })} /></label>
                  <label><span className="form-label">Terkumpul</span><input type="number" min="0" className="form-input" required value={projectForm.budgetCollected} onChange={(e) => setProjectForm({ ...projectForm, budgetCollected: Number(e.target.value) })} /></label>
                </div>
                <label><span className="form-label">Status</span><select className="form-input" value={projectForm.status} onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value as IPlannedProject["status"] })}><option value="planning">Planning</option><option value="in-progress">In Progress</option><option value="completed">Completed</option></select></label>
                <div className="flex justify-end gap-3"><button type="button" onClick={() => setModal(null)} className="rounded-xl border px-5 py-3">Batal</button><button type="submit" disabled={saving} className="rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white">Simpan</button></div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
