
import { BASE_URL } from "../api";

export type SeasonImage = {
  id: number;
  name: string | null;
  url: string;
};

export type SeasonCategory = {
  id: number;
  slug: string;
  name: string;
  image: SeasonImage | null;
};

export type GalleryAlbum = {
  id: number;
  title: string;
  categories: SeasonCategory[];
};

export type GalleryAlbumsResponse = {
  data: GalleryAlbum[];
};

export async function getGalleryAlbums(
  locale: "en" | "ar",
): Promise<GalleryAlbumsResponse> {
  const params = new URLSearchParams();

  if (locale === "en") {
    params.set("lang", "en");
  }

  const query = params.toString();

  const response = await fetch(
    `${BASE_URL}/api/v1/seasons${query ? `?${query}` : ""}`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch seasons: ${response.status}`,
    );
  }

  const result =
    (await response.json()) as GalleryAlbumsResponse;

  if (!Array.isArray(result.data)) {
    throw new Error("Invalid seasons API response");
  }

  return result;
}
