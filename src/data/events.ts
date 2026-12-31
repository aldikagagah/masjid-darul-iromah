import { getEvents as getMockEvents } from "@/data/mockApi";
import { getEventsFromApi } from "@/data/eventApi";
import { getApiBaseUrl } from "@/lib/api";
import { IEvent } from "@/types";

export async function getEvents(): Promise<IEvent[]> {
  if (!getApiBaseUrl()) return getMockEvents();
  return getEventsFromApi();
}
