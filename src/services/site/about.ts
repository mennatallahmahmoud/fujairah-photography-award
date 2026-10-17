import { BASE_URL } from "../api";


export type AboutSection =
  | "WhoWeAre"
  | "Vision"
  | "Mission"
  | "Objective";

export type AboutData = {
  id: number;
  title: string;
  image: string | null;
  attachment: string | null;
  category: string | null;
  short: string;
  date: string;
  details: string;
  link: string;
  slug: string | null;
  views: number;
};

type AboutResponse = {
  data: AboutData;
};

export async function getAboutSection(
  section: Exclude<AboutSection, "WhoWeAre">,
  locale: "en" | "ar",
): Promise<AboutData> {
  const url =
    locale === "en"
      ? `${BASE_URL}/api/v1/about/${section}?lang=en`
      : `${BASE_URL}/api/v1/about/${section}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch ${section}: ${response.status}`,
    );
  }

  const result: AboutResponse = await response.json();

  return result.data;
}

export async function getWhoWeAre(
  locale: "en" | "ar",
): Promise<AboutData> {
  const url =
    locale === "en"
      ? `${BASE_URL}/api/v1/about/who-we-are?lang=en`
      : `${BASE_URL}/api/v1/about/who-we-are`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch Who We Are: ${response.status}`,
    );
  }

  const result: AboutResponse = await response.json();

  return result.data;
}