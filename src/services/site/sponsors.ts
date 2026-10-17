import { BASE_URL } from "../api";

export type Sponsor = {
  id: number;
  name: string;
  logo: string;
  url: string;
};

export type SponsorsPagination = {
  current_page: number;
  from: number | null;
  last_page: number;
  per_page: number;
  to: number | null;
  total: number;
};

export type SponsorsResponse = {
  data: Sponsor[];
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta: SponsorsPagination;
};

export async function getSponsors(
  locale: "en" | "ar",
  page = 1
): Promise<SponsorsResponse> {
  const params = new URLSearchParams({
    page: String(page),
  });

  if (locale === "en") {
    params.set("lang", "en");
  }

  const response = await fetch(
    `${BASE_URL}/api/v1/sponsors?${params.toString()}`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch sponsors: ${response.status}`
    );
  }

  const result = (await response.json()) as SponsorsResponse;

  if (!Array.isArray(result.data) || !result.meta) {
    throw new Error("Invalid sponsors API response");
  }

  return result;
}
