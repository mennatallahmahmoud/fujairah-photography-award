import { BASE_URL } from "./api";

export type NewsItem = {
  id: number;
  title: string;
  image: string;
  date: string;
  excerpt: string;
  slug: string | null;
};

export type NewsPagination = {
  current_page: number;
  from: number | null;
  last_page: number;
  per_page: number;
  to: number | null;
  total: number;
};

export type NewsResponse = {
  data: NewsItem[];
  meta: NewsPagination;
};

export async function getNews(
  locale: "en" | "ar",
  page = 1,
): Promise<NewsResponse> {
  const baseUrl =
    locale === "en"
      ? `${BASE_URL}/api/v1/news?lang=en`
      : `${BASE_URL}/api/v1/news`;

  const separator = baseUrl.includes("?") ? "&" : "?";

  const response = await fetch(
    `${baseUrl}${separator}page=${page}`,
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch news: ${response.status}`,
    );
  }

  const result: NewsResponse =
    await response.json();

  return result;
}