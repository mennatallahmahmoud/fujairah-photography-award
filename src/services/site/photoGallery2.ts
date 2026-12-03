
import { BASE_URL } from "../api";

export type GalleryImage = {
  id: number;
  name: string | null;
  url: string;
  category_id: number;
  category: string;
};

export type GallerySeason = {
  id: number;
  title: string;
};

export type GalleryCategory = {
  id: number;
  slug: string;
  name: string;
  images: GalleryImage[];
};

export type GalleryResponse = {
  data: {
    season: GallerySeason;
    categories: GalleryCategory[];
  };
};

export async function getSeasonGallery(
  seasonId: number,
): Promise<GalleryResponse> {
  const params = new URLSearchParams({
    season: String(seasonId),
  });

  const response = await fetch(
    `${BASE_URL}/api/v1/seasons/gallery?${params.toString()}`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch gallery: ${response.status}`,
    );
  }

  const result = (await response.json()) as GalleryResponse;

  if (
    !result.data ||
    !result.data.season ||
    !Array.isArray(result.data.categories)
  ) {
    throw new Error("Invalid gallery response");
  }

  return result;
}
