import { BASE_URL } from "../api";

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
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta: NewsPagination;
};

export type NewsFilters = {
  search?: string;
  date?: string;
};

export async function getNews(
  locale: "en" | "ar",
  page = 1,
  filters: NewsFilters = {},
): Promise<NewsResponse> {
  const params = new URLSearchParams();

  if (locale === "en") {
    params.set("lang", "en");
  }

  const search = filters.search?.trim();

  if (search) {
    params.set("search", search);
  }

  if (filters.date) {
    params.set("date", filters.date);
  }

  params.set("page", String(page));

  const response = await fetch(
    `${BASE_URL}/api/v1/news?${params.toString()}`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch news: ${response.status}`,
    );
  }

  const result: NewsResponse = await response.json();

  return result;
}

export async function getNewsYears(
  locale: "en" | "ar",
): Promise<string[]> {
  const firstPage = await getNews(locale, 1);

  const allNews = [...firstPage.data];

  if (firstPage.meta.last_page > 1) {
    const remainingPages = await Promise.all(
      Array.from(
        { length: firstPage.meta.last_page - 1 },
        (_, index) => getNews(locale, index + 2),
      ),
    );

    remainingPages.forEach((page) => {
      allNews.push(...page.data);
    });
  }

  return Array.from(
    new Set(
      allNews
        .map((item) => item.date?.slice(0, 4))
        .filter((year): year is string => /^\d{4}$/.test(year ?? "")),
    ),
  ).sort((a, b) => Number(b) - Number(a));
}

export type NewsDetails = {
  id: number;
  title: string;
  image: string;
  attachment: string | null;
  category: string | null;
  short: string;
  date: string;
  details: string;
  link: string;
  slug: string | null;
  views: number;
};

export type NewsDetailsResponse = {
  data: NewsDetails;
};

export async function getNewsById(
  newsId: string | number,
  locale: "en" | "ar",
): Promise<NewsDetails> {
  const baseUrl =
    locale === "en"
      ? `${BASE_URL}/api/v1/news/${newsId}?lang=en`
      : `${BASE_URL}/api/v1/news/${newsId}`;

  const response = await fetch(baseUrl, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch news details: ${response.status}`,
    );
  }

  const result: NewsDetailsResponse = await response.json();

  return result.data;
}
