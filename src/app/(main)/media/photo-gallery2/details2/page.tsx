
"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import PhotoGalleryPage from "@/site-pages/photo-albums/photo-gallery/PhotoGalleryPage2";

function PhotoGalleryRouteContent() {
  const searchParams = useSearchParams();

  const albumId = searchParams.get("id") ?? "";
  const albumTitle = searchParams.get("title") ?? "";

  return (
    <PhotoGalleryPage
      albumId={albumId}
      albumTitle={albumTitle}
    />
  );
}

export default function PhotoGalleryRoute() {
  return (
    <Suspense fallback={<div />}>
      <PhotoGalleryRouteContent />
    </Suspense>
  );
}
