import { apiFetch } from "@/lib/api";
import { IEvent } from "@/types";

const isEvent = (value: unknown): value is IEvent => {
  if (typeof value !== "object" || value === null) return false;
  const event = value as Record<string, unknown>;
  return (
    typeof event.id === "string" &&
    typeof event.title === "string" &&
    typeof event.date === "string" &&
    typeof event.timeInfo === "string" &&
    typeof event.location === "string" &&
    typeof event.speaker === "string" &&
    typeof event.category === "string"
  );
};

export async function getEventsFromApi(): Promise<IEvent[]> {
  const events = await apiFetch<unknown[]>("events");
  if (!Array.isArray(events) || !events.every(isEvent)) {
    throw new Error("Respons event backend tidak sesuai contract");
  }
  return events;
}
