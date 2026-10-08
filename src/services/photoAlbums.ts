import { BASE_URL } from "./api";

export type GalleryAlbum = {
  id: number;
  title: string;
  cover: string;
  photos_count: number;
  SEASON: string;
};

type GalleryAlbumsResponse = {
  data: GalleryAlbum[];
};

export async function getGalleryAlbums(
  locale: "en" | "ar",
): Promise<GalleryAlbum[]> {
  const url =
    locale === "en"
      ? `${BASE_URL}/api/v1/gallery/albums?lang=en`
      : `${BASE_URL}/api/v1/gallery/albums`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch gallery albums: ${response.status}`,
    );
  }

  const result: GalleryAlbumsResponse =
    await response.json();

  return result.data;
}