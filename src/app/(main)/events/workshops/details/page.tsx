
import { Suspense } from "react";
import EventQueryRoute from "@/site-pages/events/EventQueryRoute";

export default function WorkshopDetailsRoute() {
  return (
    <Suspense fallback={null}>
      <EventQueryRoute
        type="workshop"
        page="details"
      />
    </Suspense>
  );
}
