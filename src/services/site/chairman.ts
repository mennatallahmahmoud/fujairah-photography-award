import { BASE_URL } from "../api";

export type ChairmanData = {
  id: number;
  title: string;
  image: string | null;
  attachment: string | null;
  category: string | null;
  short: string;
  date: string | null;
  details: string;
  link: string;
  slug: string | null;
  views: number;
};

type ChairmanResponse = {
  data: ChairmanData;
};

export async function getChairmanMessage(
  locale: "en" | "ar",
): Promise<ChairmanData> {
  const url =
    locale === "en"
      ? `${BASE_URL}/api/v1/about/chairman-word?lang=en`
      : `${BASE_URL}/api/v1/about/chairman-word`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch Chairman Message: ${response.status}`,
    );
  }

  const result: ChairmanResponse = await response.json();

  return result.data;
}