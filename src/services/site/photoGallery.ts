import { BASE_URL } from "../api";

export type GalleryPhoto = {
  id: number;
  title: string;
  image: string;
  embed: string;
};

export type GalleryAlbum = {
  id: number;
  title: string;
  cover: string;
  photos: GalleryPhoto[];
};

export type GalleryAlbumResponse = {
  data: GalleryAlbum;
};

export async function getGalleryAlbum(
  locale: "en" | "ar",
  albumId: number,
): Promise<GalleryAlbumResponse> {
  const baseUrl =
    locale === "en"
      ? `${BASE_URL}/api/v1/gallery/albums/${albumId}?lang=en`
      : `${BASE_URL}/api/v1/gallery/albums/${albumId}`;

  const response = await fetch(baseUrl);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch gallery album: ${response.status}`,
    );
  }

  const result: GalleryAlbumResponse =
    await response.json();

  return result;
}

