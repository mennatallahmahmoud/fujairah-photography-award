
import { Suspense } from "react";
import EventQueryRoute from "@/site-pages/events/EventQueryRoute";

export default function RoundDetailsRoute() {
  return (
    <Suspense fallback={null}>
      <EventQueryRoute
        type="round"
        page="details"
      />
    </Suspense>
  );
}
