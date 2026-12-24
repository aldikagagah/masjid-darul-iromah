import { IKasSummary } from "@/types";
import { ArrowDownLeft, ArrowUpRight, WalletCards } from "lucide-react";

interface KasCardProps {
  summary: IKasSummary;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

export function KasCard({ summary }: KasCardProps) {
  const totalFlow = summary.monthlyIncome + summary.monthlyExpense;
  const incomePercentage = totalFlow > 0 ? (summary.monthlyIncome / totalFlow) * 100 : 50;

  return (
    <div className="h-full rounded-[1.75rem] bg-primary-900 p-6 text-white shadow-[0_18px_50px_rgba(6,78,59,0.16)] sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent-400">Saldo Kas Masjid</p>
          <p className="mt-2 text-sm text-white/75 dark:text-white/80">
            Diperbarui {new Date(summary.lastUpdated).toLocaleDateString("id-ID", { dateStyle: "long" })}
          </p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10">
          <WalletCards size={21} />
        </div>
      </div>

      <p className="mt-8 wrap-break-word font-serif text-4xl font-bold tracking-tight sm:text-5xl">
        {formatCurrency(summary.totalBalance)}
      </p>

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4">
          <div className="flex items-center gap-2 text-emerald-300">
            <ArrowDownLeft size={18} />
            <span className="text-xs font-semibold uppercase tracking-wider">Pemasukan</span>
          </div>
          <p className="mt-2 text-xl font-bold">{formatCurrency(summary.monthlyIncome)}</p>
          <p className="mt-1 text-xs text-white/65 dark:text-white/75">Bulan ini</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4">
          <div className="flex items-center gap-2 text-rose-300">
            <ArrowUpRight size={18} />
            <span className="text-xs font-semibold uppercase tracking-wider">Pengeluaran</span>
          </div>
          <p className="mt-2 text-xl font-bold">{formatCurrency(summary.monthlyExpense)}</p>
          <p className="mt-1 text-xs text-white/65 dark:text-white/75">Bulan ini</p>
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-2 flex justify-between text-xs text-white/70 dark:text-white/80">
          <span>Pemasukan {Math.round(incomePercentage)}%</span>
          <span>Pengeluaran {Math.round(100 - incomePercentage)}%</span>
        </div>
        <div className="flex h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full bg-emerald-400" style={{ width: `${incomePercentage}%` }} />
          <div className="h-full bg-rose-400" style={{ width: `${100 - incomePercentage}%` }} />
        </div>
      </div>
    </div>
  );
}
