
import { BASE_URL } from "../api";

export type TimelineItem = {
  id: number;
  title: string;
  label: string;
  month: string;
  day: string | null;
  year: string;
};

type TimelineResponse = {
  data: TimelineItem[];
  links?: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};

export async function getTimeline(
  locale: "en" | "ar",
): Promise<TimelineItem[]> {
  const url =
    locale === "en"
      ? `${BASE_URL}/api/v1/timeline?lang=en`
      : `${BASE_URL}/api/v1/timeline`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch timeline: ${response.status}`,
    );
  }

  const result: TimelineResponse = await response.json();

  return result.data;
}
