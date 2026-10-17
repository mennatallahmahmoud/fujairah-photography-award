import { BASE_URL } from "../api";

export type CategoryPrize = {
  place: string;
  amount: string;
};

export type AwardCategory = {
  id: number;
  season: string;
  type: string;
  title: string;
  description: string;
  image: string | null;
  prizes: CategoryPrize[];
};

type CategoriesResponse = {
  data: AwardCategory[];
};

export async function getCategories(
  locale: "en" | "ar",
  signal?: AbortSignal,
): Promise<AwardCategory[]> {
  const url =
    locale === "en"
      ? `${BASE_URL}/api/v1/categories?lang=en`
      : `${BASE_URL}/api/v1/categories`;

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch categories: ${response.status}`,
    );
  }

  const result: CategoriesResponse = await response.json();

  if (!Array.isArray(result.data)) {
    throw new Error("Invalid categories response");
  }

  return result.data;
}