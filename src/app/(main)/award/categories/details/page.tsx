
"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import CategoryDetailsPage from "@/site-pages/award/categories/category-details/CategoryDetailsPage";

function CategoryDetailsContent() {
  const searchParams = useSearchParams();
  const categoryId = searchParams.get("id");

  return <CategoryDetailsPage categoryId={categoryId ?? ""} />;
}

export default function CategoryDetailsRoute() {
  return (
    <Suspense fallback={<div />}>
      <CategoryDetailsContent />
    </Suspense>
  );
}
