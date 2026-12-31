import { apiFetch } from "@/lib/api";
import { IMosqueProfile } from "@/types";

const isMosqueProfile = (value: unknown): value is IMosqueProfile => {
  if (typeof value !== "object" || value === null) return false;
  const profile = value as Record<string, unknown>;
  const contact =
    typeof profile.contact === "object" && profile.contact !== null
      ? profile.contact as Record<string, unknown>
      : null;
  return (
    typeof profile.name === "string" &&
    typeof profile.address === "string" &&
    typeof profile.vision === "string" &&
    typeof profile.shortHistory === "string" &&
    contact !== null &&
    typeof contact.phone === "string" &&
    typeof contact.email === "string" &&
    typeof contact.instagram === "string"
  );
};

export async function getMosqueProfileFromApi(): Promise<IMosqueProfile> {
  const profile = await apiFetch<unknown>("mosque-profile");
  if (!isMosqueProfile(profile)) {
    throw new Error("Respons profil masjid backend tidak sesuai contract");
  }
  return profile;
}
