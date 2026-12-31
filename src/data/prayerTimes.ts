import { getPrayerTimes as getMockPrayerTimes } from "@/data/mockApi";
import { getPrayerTimesFromApi } from "@/data/prayerApi";
import { getApiBaseUrl } from "@/lib/api";
import { IPrayerTime } from "@/types";

export async function getPrayerTimes(): Promise<IPrayerTime> {
  if (!getApiBaseUrl()) return getMockPrayerTimes();
  return getPrayerTimesFromApi();
}
