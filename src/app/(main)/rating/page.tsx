import { Suspense } from "react";
import RatingPage from "@/site-pages/rating/RatingPage";

export default function RatingRoute() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <RatingPage />
    </Suspense>
  );
}