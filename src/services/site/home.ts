import { BASE_URL } from "../api";

export type HeroSlide = {
  id: number;
  title: string;
  subtitle: string;
  image: string;
};

export type HeroResponse = {
  data: HeroSlide[];
};

export async function getHeroSection(
  locale: "en" | "ar",
): Promise<HeroResponse> {
  const url =
    locale === "en"
      ? `${BASE_URL}/api/v1/hero-section?lang=en`
      : `${BASE_URL}/api/v1/hero-section`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch hero section: ${response.status}`,
    );
  }

  const result: HeroResponse = await response.json();

  return result;
}