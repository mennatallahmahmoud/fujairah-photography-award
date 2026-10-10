
import { BASE_URL } from "./api";

export type EventType = "workshop" | "round";

export type EventSeason = {
  id: number;
  name: string;
};

export type EventItem = {
  id: number;
  code: string;
  type: EventType;
  title: string;
  details: string;
  dateFrom: string | null;
  dateTo: string | null;
  daysNo: number | null;
  lecturer: string | null;
  place: string | null;
  eventTime: string | null;
  images: string[];
  season: EventSeason | null;
};

type EventsResponse = {
  data: EventItem[];
};

export async function getEvents(
  locale: "en" | "ar",
  type: EventType,
): Promise<EventItem[]> {
  const params = new URLSearchParams({ type });

  // Temporary until the backend officially supports language selection.
  if (locale === "en") {
    params.set("lang", "en");
  }

  const response = await fetch(
    `${BASE_URL}/api/v1/events?${params.toString()}`,
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch ${type} events: ${response.status}`);
  }

  const result: EventsResponse = await response.json();

  if (!Array.isArray(result.data)) {
    throw new Error("Invalid events API response: data must be an array.");
  }

  // Report only records matching the requested type.
  return result.data.filter((event) => event.type === type);
}
