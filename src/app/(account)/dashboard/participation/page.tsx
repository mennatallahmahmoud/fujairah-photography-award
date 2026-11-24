
import { Suspense } from "react";
import ParticipationPage from "@/dash-pages/participation/ParticipationPage";

export default function ParticipationRoute() {
  return (
    <Suspense fallback={null}>
      <ParticipationPage />
    </Suspense>
  );
}
