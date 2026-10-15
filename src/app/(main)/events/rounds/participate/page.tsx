
import { Suspense } from "react";
import EventQueryRoute from "@/site-pages/events/EventQueryRoute";

export default function RoundParticipationRoute() {
  return (
    <Suspense fallback={null}>
      <EventQueryRoute
        type="round"
        page="participate"
      />
    </Suspense>
  );
}
