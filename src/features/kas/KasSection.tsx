import { IKasSummary, ITransaction, IPlannedProject } from "@/types";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { KasCard } from "./KasCard";
import { ProjectCard } from "./ProjectCard";
import { DonationActionCard } from "./DonationActionCard";

interface KasSectionProps {
  summary: IKasSummary;
  transactions: ITransaction[];
  projects: IPlannedProject[];
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

export function KasSection({ summary, transactions, projects }: KasSectionProps) {
  if (!summary) return null;

  return (
    <section id="kas" className="scroll-mt-20 bg-[#f7f8f5] py-20 dark:bg-[#111e1a] md:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <SectionHeading
            title="Laporan Kas & Pembangunan"
            subtitle="Informasi keuangan masjid yang ringkas, terbuka, dan mudah dipahami."
            alignment="left"
          />
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <ScrollReveal className="lg:col-span-8">
            <KasCard summary={summary} />
          </ScrollReveal>

          <ScrollReveal className="lg:col-span-4" delay={0.08}>
            <DonationActionCard />
          </ScrollReveal>

          <ScrollReveal className="lg:col-span-8" delay={0.12}>
            <div className="rounded-[1.75rem] border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-[#15241f] sm:p-7">
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent-600">Pembangunan</p>
                  <h3 className="mt-1 font-serif text-2xl font-bold text-primary-900 dark:text-[#edf4ef]">Program Masjid</h3>
                </div>
                <p className="hidden text-sm text-gray-500 sm:block">{projects.length} program</p>
              </div>
              <div className="divide-y divide-gray-100">
                {projects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal className="lg:col-span-4" delay={0.16}>
            <div className="rounded-[1.75rem] border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-[#15241f] sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent-600">Mutasi</p>
                  <h3 className="mt-1 font-serif text-xl font-bold text-primary-900 dark:text-[#edf4ef]">Terbaru</h3>
                </div>
                <span className="text-xs text-gray-400">5 terakhir</span>
              </div>
              <div className="divide-y divide-gray-100">
                {transactions.slice(0, 5).map((transaction) => (
                  <div key={transaction.id} className="flex items-center gap-3 py-3.5 first:pt-0 last:pb-0">
                    <div className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                      transaction.type === "income" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                    )}>
                      {transaction.type === "income" ? <ArrowDownRight size={18} /> : <ArrowUpRight size={18} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-gray-800 dark:text-[#edf4ef]">{transaction.description}</p>
                      <p className="mt-0.5 text-xs text-gray-400 dark:text-[#a9b8b0]">
                        {new Date(transaction.date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                    <p className={cn(
                      "shrink-0 text-sm font-bold",
                      transaction.type === "income" ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"
                    )}>
                      {transaction.type === "income" ? "+" : "-"}{formatCurrency(transaction.amount).replace("Rp", "Rp ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
