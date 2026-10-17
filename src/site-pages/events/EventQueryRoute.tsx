
"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";

import EventDetailsPage from "@/site-pages/events/EventDetailsPage";
import EventParticipationPage from "@/site-pages/events/EventParticipationPage";
import type { EventType } from "@/services/site/events";

type EventQueryRouteProps = {
  type: EventType;
  page: "details" | "participate";
};

export default function EventQueryRoute({
  type,
  page,
}: EventQueryRouteProps) {
  const searchParams = useSearchParams();
  const eventId = searchParams.get("id");

  const translationNamespace =
    page === "details"
      ? type === "workshop"
        ? "events.workshops.details"
        : "events.rounds.details"
      : "events.participation";

  const t = useTranslations(translationNamespace);

  if (!eventId?.trim()) {
    return (
      <main>
        <section
          style={{
            minHeight: "50vh",
            display: "grid",
            placeContent: "center",
            textAlign: "center",
            padding: "32px 20px",
          }}
        >
          <h1>{t("notFoundTitle")}</h1>
          <p>{t("notFoundDescription")}</p>
        </section>
      </main>
    );
  }

  if (page === "details") {
    return <EventDetailsPage eventId={eventId} type={type} />;
  }

  return <EventParticipationPage eventId={eventId} eventType={type} />;
}
