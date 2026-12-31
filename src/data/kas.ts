import {
  getKasSummary as getMockKasSummary,
  getTransactions as getMockTransactions,
  getPlannedProjects as getMockProjects,
} from "@/data/mockApi";
import {
  getKasSummaryFromApi,
  getProjectsFromApi,
  getTransactionsFromApi,
} from "@/data/kasApi";
import { getApiBaseUrl } from "@/lib/api";
import { IKasSummary, IPlannedProject, ITransaction } from "@/types";

export async function getKasSummary(): Promise<IKasSummary> {
  if (!getApiBaseUrl()) return getMockKasSummary();
  return getKasSummaryFromApi();
}

export async function getTransactions(): Promise<ITransaction[]> {
  if (!getApiBaseUrl()) return getMockTransactions();
  return getTransactionsFromApi();
}

export async function getPlannedProjects(): Promise<IPlannedProject[]> {
  if (!getApiBaseUrl()) return getMockProjects();
  return getProjectsFromApi();
}
