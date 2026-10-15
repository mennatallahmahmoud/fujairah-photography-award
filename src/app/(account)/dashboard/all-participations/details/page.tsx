
import { Suspense } from "react";

import ParticipationDetails from "@/dash-pages/ParticipationDetails/ParticipationDetailsPage";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ParticipationDetails />
    </Suspense>
  );
}
