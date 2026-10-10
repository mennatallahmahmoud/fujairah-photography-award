import { BASE_URL } from "./api";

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
  const baseUrl =
    locale === "en"
      ? `${BASE_URL}/api/v1/sponsors?lang=en`
      : `${BASE_URL}/api/v1/sponsors`;

  const separator = baseUrl.includes("?") ? "&" : "?";

  const response = await fetch(
    `${baseUrl}${separator}page=${page}`
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch sponsors: ${response.status}`
    );
  }

  return (await response.json()) as SponsorsResponse;
}