
import { BASE_URL } from "../api";

export type Season = {
  name: string;
  name_en: string;
  startDate: string;
  endDate: string;
  closeDate: string;
};

export type SeasonResponse = {
  data: Season;
};

export async function getTimeline(
  locale: "en" | "ar",
): Promise<Season> {
  const url =
    locale === "en"
      ? `${BASE_URL}/api/v1/season?lang=en`
      : `${BASE_URL}/api/v1/season`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch season: ${response.status}`,
    );
  }

  const result: SeasonResponse = await response.json();

  if (!result.data) {
    throw new Error("Season data is missing");
  }

  return result.data;
}
