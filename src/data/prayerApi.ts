import { apiFetch } from "@/lib/api";
import { IPrayerTime } from "@/types";

const isPrayerTime = (value: unknown): value is IPrayerTime => {
  if (typeof value !== "object" || value === null) return false;
  const prayer = value as Record<string, unknown>;
  return (
    typeof prayer.date === "string" &&
    typeof prayer.hijriDate === "string" &&
    typeof prayer.subuh === "string" &&
    typeof prayer.terbit === "string" &&
    typeof prayer.dzuhur === "string" &&
    typeof prayer.ashar === "string" &&
    typeof prayer.maghrib === "string" &&
    typeof prayer.isya === "string"
  );
};

export async function getPrayerTimesFromApi(): Promise<IPrayerTime> {
  const prayer = await apiFetch<unknown>("prayer-times");
  if (!isPrayerTime(prayer)) {
    throw new Error("Respons jadwal sholat backend tidak sesuai contract");
  }
  return prayer;
}
