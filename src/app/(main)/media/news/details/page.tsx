
"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import NewsDetailsPage from "@/site-pages/news/news-details/NewsDetailsPage";

function NewsDetailsContent() {
  const searchParams = useSearchParams();
  const newsId = searchParams.get("id");

  return <NewsDetailsPage newsId={newsId ?? ""} />;
}

export default function NewsDetailsRoute() {
  return (
    <Suspense fallback={<div />}>
      <NewsDetailsContent />
    </Suspense>
  );
}
