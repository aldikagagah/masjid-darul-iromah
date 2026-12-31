import { getAnnouncements as getMockAnnouncements } from "@/data/mockApi";
import { getAnnouncementsFromApi } from "@/data/announcementApi";
import { getApiBaseUrl } from "@/lib/api";
import { IAnnouncement } from "@/types";

export async function getAnnouncements(): Promise<IAnnouncement[]> {
  if (!getApiBaseUrl()) return getMockAnnouncements();
  return getAnnouncementsFromApi();
}
