
import { Suspense } from "react";
import EventQueryRoute from "@/site-pages/events/EventQueryRoute";

export default function WorkshopParticipationRoute() {
  return (
    <Suspense fallback={null}>
      <EventQueryRoute
        type="workshop"
        page="participate"
      />
    </Suspense>
  );
}
