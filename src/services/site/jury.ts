import { BASE_URL } from "../api";

export type JuryMember = {
  id: number;
  name: string;
  title: string;
  nationality: string;
  description: string;
  seasonNumber: string;
  image: string | null;
};

type JuryResponse = {
  data: JuryMember[];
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

export async function getJury(
  locale: "en" | "ar",
): Promise<JuryMember[]> {
  const url =
    locale === "en"
      ? `${BASE_URL}/api/v1/jury?lang=en`
      : `${BASE_URL}/api/v1/jury`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch jury members: ${response.status}`,
    );
  }

  const result: JuryResponse = await response.json();

  return result.data;
}
