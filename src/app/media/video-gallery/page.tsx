import VideoGalleryPage from "@/site-pages/video-gallery/VideoGalleryPage";

export function generateStaticParams() {
  return [
    { albumId: "1" },
    { albumId: "2" },
    { albumId: "3" },
    { albumId: "4" },
    { albumId: "5" },
    { albumId: "6" },
  ];
}

export default function VideoGallery() {
    return <VideoGalleryPage />
}