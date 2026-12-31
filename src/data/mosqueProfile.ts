import { getMosqueProfile as getMockMosqueProfile } from "@/data/mockApi";
import { getMosqueProfileFromApi } from "@/data/mosqueProfileApi";
import { getApiBaseUrl } from "@/lib/api";
import { IMosqueProfile } from "@/types";

export async function getMosqueProfile(): Promise<IMosqueProfile> {
  if (!getApiBaseUrl()) return getMockMosqueProfile();
  return getMosqueProfileFromApi();
}
