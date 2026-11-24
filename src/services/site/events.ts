import { BASE_URL } from "../api";

export type EventType = "workshop" | "round";

export type EventSeason = {
  id: number;
  name: string;
};

export type EventItem = {
  id: number;
  code: string;
  type: EventType;
  title: string;
  details: string;
  dateFrom: string | null;
  dateTo: string | null;
  daysNo: number | null;
  lecturer: string | null;
  place: string | null;
  eventTime: string | null;
  closed: boolean;
  images: string[];
  season: EventSeason | null;
};

export type EventsPagination = {
  current_page: number;
  from: number | null;
  last_page: number;
  per_page: number;
  to: number | null;
  total: number;
};

type EventsResponse = {
  data: EventItem[];
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta: EventsPagination;
};

export type PaginatedEventsResult = EventsResponse;

type EventDetailsResponse = {
  data: EventItem;
};

function getEventsUrl(path: string, locale: "en" | "ar") {
  const params = new URLSearchParams();

  if (locale === "en") {
    params.set("lang", "en");
  }

  const query = params.toString();

  return `${BASE_URL.replace(/\/+$/, "")}/api/v1/events/${path}${
    query ? `?${query}` : ""
  }`;
}

export async function getEvents(
  locale: "en" | "ar",
  type: EventType,
  page = 1,
  search = "",
): Promise<PaginatedEventsResult> {
  const params = new URLSearchParams({
    type,
    page: String(page),
  });

  const normalizedSearch = search.trim();

  if (normalizedSearch) {
    params.set("search", normalizedSearch);
  }

  if (locale === "en") {
    params.set("lang", "en");
  }

  const response = await fetch(
    `${BASE_URL.replace(/\/+$/, "")}/api/v1/events?${params.toString()}`,
    { cache: "no-store" },
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch ${type} events: ${response.status}`,
    );
  }

  const result: PaginatedEventsResult = await response.json();

  if (
    !Array.isArray(result.data) ||
    !result.meta ||
    typeof result.meta.current_page !== "number" ||
    typeof result.meta.last_page !== "number" ||
    typeof result.meta.per_page !== "number" ||
    typeof result.meta.total !== "number"
  ) {
    throw new Error("Invalid events API response.");
  }

  return result;
}

export async function getEventById(
  locale: "en" | "ar",
  id: string | number,
  expectedType?: EventType,
): Promise<EventItem> {
  if (!String(id).trim()) {
    throw new Error("An event ID is required.");
  }

  const response = await fetch(
    getEventsUrl(encodeURIComponent(String(id)), locale),
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch event ${id}: ${response.status}`,
    );
  }

  const result: EventDetailsResponse = await response.json();

  if (
    !result.data ||
    typeof result.data !== "object" ||
    result.data.id === undefined
  ) {
    throw new Error("Invalid event details API response.");
  }

  if (expectedType && result.data.type !== expectedType) {
    throw new Error(`Event ${id} is not a ${expectedType}.`);
  }

  return result.data;
}

export type ParticipateEventPayload = {
  name: string;
  phone: string;
  email: string;
};

export type ParticipateEventResponse = {
  message: string;
  data: {
    id: number;
    eventId: number;
  };
};

export async function participateInEvent(
  eventId: string | number,
  payload: ParticipateEventPayload,
): Promise<ParticipateEventResponse> {
  if (!String(eventId).trim()) {
    throw new Error("An event ID is required.");
  }

  const response = await fetch(
    `${BASE_URL.replace(/\/+$/, "")}/api/v1/events/${encodeURIComponent(
      String(eventId),
    )}/participate`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.message ||
        `Failed to register for event: ${response.status}`,
    );
  }

  if (
    !result?.data ||
    typeof result.data.id !== "number" ||
    typeof result.data.eventId !== "number"
  ) {
    throw new Error("Invalid participation API response.");
  }

  return result as ParticipateEventResponse;
}
