import { BASE_URL } from "../api";

export type GalleryVideo = {
  id: number;
  title: string;
  season: string;
  youtube_url: string;
  youtube_id: string | null;
};

type GalleryVideosResponse = {
  data: GalleryVideo[];
};

export async function getGalleryVideos(
  locale: "en" | "ar",
): Promise<GalleryVideo[]> {
  const url =
    locale === "en"
      ? `${BASE_URL}/api/v1/gallery/videos?lang=en`
      : `${BASE_URL}/api/v1/gallery/videos`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch Gallery Videos: ${response.status}`,
    );
  }

  const result: GalleryVideosResponse = await response.json();

  return result.data;
}