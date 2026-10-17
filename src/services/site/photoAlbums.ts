import { BASE_URL } from "../api";

export type GalleryAlbum = {
  id: number;
  title: string;
  cover: string;
  photos_count: number;
  SEASON: string;
};

export type GalleryAlbumsPagination = {
  current_page: number;
  from: number | null;
  last_page: number;
  per_page: number;
  to: number | null;
  total: number;
};

export type GalleryAlbumsResponse = {
  data: GalleryAlbum[];
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta: GalleryAlbumsPagination;
};

export async function getGalleryAlbums(
  locale: "en" | "ar",
  page = 1,
): Promise<GalleryAlbumsResponse> {
  const params = new URLSearchParams({
    page: String(page),
  });

  if (locale === "en") {
    params.set("lang", "en");
  }

  const response = await fetch(
    `${BASE_URL}/api/v1/gallery/albums?${params.toString()}`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch gallery albums: ${response.status}`,
    );
  }

  const result =
    (await response.json()) as GalleryAlbumsResponse;

  if (!Array.isArray(result.data) || !result.meta) {
    throw new Error("Invalid gallery albums API response");
  }

  return result;
}
