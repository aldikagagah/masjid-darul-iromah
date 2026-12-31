import { apiFetch } from "@/lib/api";
import { IKasSummary, IPlannedProject, ITransaction } from "@/types";

const isKasSummary = (value: unknown): value is IKasSummary => {
  if (typeof value !== "object" || value === null) return false;
  const summary = value as Record<string, unknown>;
  return (
    typeof summary.totalBalance === "number" &&
    typeof summary.monthlyIncome === "number" &&
    typeof summary.monthlyExpense === "number" &&
    typeof summary.lastUpdated === "string"
  );
};

const isTransaction = (value: unknown): value is ITransaction => {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.description === "string" &&
    (item.type === "income" || item.type === "expense") &&
    typeof item.amount === "number" &&
    typeof item.date === "string"
  );
};

const isProject = (value: unknown): value is IPlannedProject => {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    typeof item.description === "string" &&
    typeof item.budgetEstimated === "number" &&
    typeof item.budgetCollected === "number" &&
    (item.status === "planning" || item.status === "in-progress" || item.status === "completed") &&
    (item.estimatedCompletion === undefined || typeof item.estimatedCompletion === "string")
  );
};

export async function getKasSummaryFromApi(): Promise<IKasSummary> {
  const summary = await apiFetch<unknown>("kas/summary");
  if (!isKasSummary(summary)) throw new Error("Respons ringkasan kas tidak sesuai contract");
  return summary;
}

export async function getTransactionsFromApi(): Promise<ITransaction[]> {
  const transactions = await apiFetch<unknown[]>("kas/transactions");
  if (!Array.isArray(transactions) || !transactions.every(isTransaction)) {
    throw new Error("Respons transaksi tidak sesuai contract");
  }
  return transactions;
}

export async function getProjectsFromApi(): Promise<IPlannedProject[]> {
  const projects = await apiFetch<unknown[]>("projects");
  if (!Array.isArray(projects) || !projects.every(isProject)) {
    throw new Error("Respons proyek tidak sesuai contract");
  }
  return projects;
}
