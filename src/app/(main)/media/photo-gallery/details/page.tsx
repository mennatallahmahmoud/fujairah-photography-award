"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import PhotoGalleryPage from "@/site-pages/photo-albums/photo-gallery/PhotoGalleryPage";

function PhotoGalleryRouteContent() {
  const searchParams = useSearchParams();
  const albumId = searchParams.get("id") ?? "";

  return <PhotoGalleryPage albumId={albumId} />;
}

export default function PhotoGalleryRoute() {
  return (
    <Suspense fallback={<div />}>
      <PhotoGalleryRouteContent />
    </Suspense>
  );
}

