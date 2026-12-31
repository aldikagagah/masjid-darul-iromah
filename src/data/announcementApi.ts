import { apiFetch } from "@/lib/api";
import { IAnnouncement } from "@/types";

const isAnnouncement = (value: unknown): value is IAnnouncement => {
  if (typeof value !== "object" || value === null) return false;
  const announcement = value as Record<string, unknown>;
  return (
    typeof announcement.id === "string" &&
    typeof announcement.message === "string" &&
    (announcement.linkText === undefined || typeof announcement.linkText === "string") &&
    (announcement.linkUrl === undefined || typeof announcement.linkUrl === "string") &&
    (announcement.type === "info" ||
      announcement.type === "warning" ||
      announcement.type === "urgent")
  );
};

export async function getAnnouncementsFromApi(): Promise<IAnnouncement[]> {
  const announcements = await apiFetch<unknown[]>("announcements");
  if (!Array.isArray(announcements) || !announcements.every(isAnnouncement)) {
    throw new Error("Respons pengumuman backend tidak sesuai contract");
  }
  return announcements;
}
