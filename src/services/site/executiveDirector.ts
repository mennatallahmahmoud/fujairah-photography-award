import { BASE_URL } from "../api";

export type ExecutiveDirectorData = {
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

type ExecutiveDirectorResponse = {
  data: ExecutiveDirectorData;
};

export async function getExecutiveDirectorMessage(
  locale: "en" | "ar",
): Promise<ExecutiveDirectorData> {
  const url =
    locale === "en"
      ? `${BASE_URL}/api/v1/about/ceo-message?lang=en`
      : `${BASE_URL}/api/v1/about/ceo-message`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch Executive Director Message: ${response.status}`,
    );
  }

  const result: ExecutiveDirectorResponse =
    await response.json();

  return result.data;
}