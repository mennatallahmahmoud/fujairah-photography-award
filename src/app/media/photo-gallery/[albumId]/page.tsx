import PhotoGalleryPage from "@/site-pages/photo-albums/photo-gallery/PhotoGalleryPage";
import { BASE_URL } from "@/services/api";

type AlbumPageProps = {
  params: Promise<{
    albumId: string;
  }>;
};

type AlbumsResponse = {
  data: {
    id: number;
  }[];
};

export async function generateStaticParams() {
  const response = await fetch(
    `${BASE_URL}/api/v1/gallery/albums`,
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch gallery albums: ${response.status}`,
    );
  }

  const result: AlbumsResponse = await response.json();

  return result.data.map((album) => ({
    albumId: String(album.id),
  }));
}

export default async function AlbumPage({
  params,
}: AlbumPageProps) {
  const { albumId } = await params;

  return <PhotoGalleryPage albumId={albumId} />;
}