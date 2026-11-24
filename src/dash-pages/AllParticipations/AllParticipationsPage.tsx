
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { Eye, FileText, RefreshCw, Pencil } from "lucide-react";

import {
  getAllParticipationRequest,
  type AllParticipationItem,
} from "@/services/dashboard/all-participation";
import { getTimeline } from "@/services/site/timeline";

import {
  getParticipationStatus,
  type ParticipationStatusItem,
} from "@/services/dashboard/participation-status";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import styles from "./AllParticipationsPage.module.css";

type Locale = "en" | "ar";

type Messages = {
  title: string;
  description: string;
  number: string;
  date: string;
  topic: string;
  status: string;
  actions: string;
  loading: string;
  empty: string;
  error: string;
  retry: string;
  details: string;
  submitted: string;
  pending: string;
  approved: string;
  rejected: string;
  unavailable: string;
  edit: string;
};

type ResultMessages = {
  unavailable: string;
  results: {
    firstPlace: string;
    firstPlaceBestWork: string;
    secondPlace: string;
    thirdPlace: string;
    notSelected: string;
  };
};

type ParticipationOutcome =
  | "unavailable"
  | "notSelected"
  | "firstPlace"
  | "firstPlaceBestWork"
  | "secondPlace"
  | "thirdPlace";

function getParticipationList(
  responseData: {
    data?: AllParticipationItem[];
  },
): AllParticipationItem[] | null {
  if (Array.isArray(responseData.data)) {
    return responseData.data;
  }

  return null;
}

function getTopicName(item: AllParticipationItem): string {
  return item.topic?.name || "";
}

function getParticipationDate(item: AllParticipationItem): string {
  return item.submittedAt || "";
}

function formatDate(value: string, locale: Locale): string {
  if (!value) return "";

  const normalizedValue = value.includes(" ") && !value.includes("T")
    ? value.replace(" ", "T")
    : value;

  const date = new Date(normalizedValue);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(
    locale === "ar" ? "ar-EG" : "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  ).format(date);
}

function isBeforeCloseDate(closeDate: string): boolean {
  if (!closeDate) return false;

  const closeDateOnly = closeDate.trim().slice(0, 10);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(closeDateOnly)) {
    return false;
  }

  const today = new Date();

  const todayDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return todayDate < closeDateOnly;
}

function getStatusClass(status: string): string {
  const normalized = status.trim().toLowerCase();

  if (
    ["approved", "accepted", "completed", "مقبول", "معتمد"].includes(
      normalized,
    )
  ) {
    return styles.statusApproved;
  }

  if (["rejected", "declined", "مرفوض"].includes(normalized)) {
    return styles.statusRejected;
  }

  if (
    [
      "pending",
      "under_review",
      "in_review",
      "قيد المراجعة",
    ].includes(normalized)
  ) {
    return styles.statusPending;
  }

  return styles.statusDefault;
}

function translateStatus(status: string, messages: Messages): string {
  const normalized = status.trim().toLowerCase();

  if (
    ["approved", "accepted", "completed", "مقبول", "معتمد"].includes(
      normalized,
    )
  ) {
    return messages.approved;
  }

  if (["rejected", "declined", "مرفوض"].includes(normalized)) {
    return messages.rejected;
  }

  if (
    [
      "pending",
      "under_review",
      "in_review",
      "قيد المراجعة",
    ].includes(normalized)
  ) {
    return messages.pending;
  }

  if (["submitted", "تم الإرسال"].includes(normalized)) {
    return messages.submitted;
  }

  return status;
}

function isActiveFlag(value: string | null | undefined): boolean {
  return value?.trim().toLowerCase() === "yes";
}

function getParticipationOutcome(
  item: ParticipationStatusItem | undefined,
): ParticipationOutcome {
  if (!item || !isActiveFlag(item.winnersConfirmed)) {
    return "unavailable";
  }

  const position = Number(item.porder);
  const hasBestWork = Boolean(item.winners?.trim());

  if (position === 1) {
    return hasBestWork ? "firstPlaceBestWork" : "firstPlace";
  }

  if (position === 2) return "secondPlace";
  if (position === 3) return "thirdPlace";

  return "notSelected";
}

export default function AllParticipation() {
  const router = useRouter();
  const currentLocale = useLocale();

  const locale: Locale = currentLocale === "ar" ? "ar" : "en";

  const messages = (
    locale === "ar"
      ? arMessages.dashboard.allParticipation
      : enMessages.dashboard.allParticipation
  ) as Messages;

  const resultMessages = (
    locale === "ar"
      ? arMessages.dashboard.participationStatus
      : enMessages.dashboard.participationStatus
  ) as ResultMessages;

  const [participations, setParticipations] = useState<
    AllParticipationItem[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [isEditAllowed, setIsEditAllowed] = useState(false);
  const [participationStatuses, setParticipationStatuses] = useState<
    ParticipationStatusItem[]
  >([]);

  useEffect(() => {
    let cancelled = false;

    async function loadParticipations() {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("fpa_access_token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const result = await getAllParticipationRequest(token, locale);


        if (cancelled) return;

        if (result.status === 401 || result.status === 403) {
          router.replace("/login");
          return;
        }

        if (!result.ok) {
          console.error(
            "[AllParticipation] API request failed:",
            result.status,
            result.data,
          );

          setError(result.data.message || messages.error);
          return;
        }

        const list = getParticipationList(result.data);

        if (!list) {
          console.error(
            "[AllParticipation] Unexpected response structure:",
            result.data,
          );

          setError(messages.error);
          return;
        }

        setParticipations(list);
      } catch (requestError) {
        console.error(
          "[AllParticipation] Request exception:",
          requestError,
        );

        if (!cancelled) {
          setError(messages.error);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadParticipations();

    return () => {
      cancelled = true;
    };
  }, [locale, router, retryKey, messages.error]);

  useEffect(() => {
    let cancelled = false;

    async function loadParticipationStatuses() {
      try {
        const data = await getParticipationStatus(locale);

        if (!cancelled) {
          setParticipationStatuses(data);
        }
      } catch (error) {
        console.error(
          "[AllParticipation] Failed to fetch participation statuses:",
          error,
        );

        if (!cancelled) {
          setParticipationStatuses([]);
        }
      }
    }

    void loadParticipationStatuses();

    return () => {
      cancelled = true;
    };
  }, [locale]);

  useEffect(() => {
    let cancelled = false;

    async function loadSeason() {
      try {
        const season = await getTimeline(locale);

        if (cancelled) return;

        setIsEditAllowed(isBeforeCloseDate(season.closeDate));
      } catch (error) {
        console.error("[AllParticipation] Failed to fetch season:", error);

        if (!cancelled) {
          setIsEditAllowed(false);
        }
      }
    }

    void loadSeason();

    return () => {
      cancelled = true;
    };
  }, [locale]);

  return (
    <main className={styles.page} dir={locale === "ar" ? "rtl" : "ltr"}>
      <div className={styles.container}>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.title}>{messages.title}</h1>
            <p className={styles.description}>
              {messages.description}
            </p>
          </div>
        </header>

        <section className={styles.tableCard} aria-label={messages.title}>
          {loading ? (
            <div className={styles.state} role="status">
              <span className={styles.spinner} />
              <p>{messages.loading}</p>
            </div>
          ) : error ? (
            <div className={styles.state}>
              <div className={styles.stateIcon}>
                <RefreshCw size={21} />
              </div>

              <p className={styles.stateMessage}>{error}</p>

              <button
                type="button"
                className={styles.retryButton}
                onClick={() => setRetryKey((previous) => previous + 1)}
              >
                <RefreshCw size={15} />
                {messages.retry}
              </button>
            </div>
          ) : participations.length === 0 ? (
            <div className={styles.state}>
              <div className={styles.stateIcon}>
                <FileText size={23} />
              </div>

              <p className={styles.stateMessage}>{messages.empty}</p>
            </div>
          ) : (
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">{messages.number}</th>
                    <th scope="col">{messages.date}</th>
                    <th scope="col">{messages.topic}</th>
                    <th scope="col">{messages.status}</th>
                    <th scope="col" className={styles.actionsHeader}>
                      {messages.actions}
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {participations.map((item) => {
                    const topicName = getTopicName(item);
                    const date = getParticipationDate(item);
                    const participationStatus = participationStatuses.find(
                      (statusItem) => statusItem.id === item.id,
                    );

                    const outcome = getParticipationOutcome(participationStatus);

                    const resultMessage =
                      outcome === "unavailable"
                        ? resultMessages.unavailable
                        : resultMessages.results[outcome];

                    const status =
                      typeof item.status === "string"
                        ? item.status
                        : "";

                    return (
                      <tr key={item.id}>
                        <td>
                          <span className={styles.participationCode}>
                            {item.code ?? messages.unavailable}
                          </span>
                        </td>

                        <td className={styles.dateCell}>
                          {formatDate(date, locale) || messages.unavailable}
                        </td>

                        <td className={styles.topicCell}>
                          {topicName || messages.unavailable}
                        </td>

                        <td>
                          {outcome === "unavailable" ? (
                            <span className={styles.unavailable}>
                              {resultMessage}
                            </span>
                          ) : (
                            <span
                              className={`${styles.status} ${
                                outcome === "notSelected"
                                  ? styles.statusRejected
                                  : styles.statusApproved
                              }`}
                            >
                              <span className={styles.statusDot} />
                              {resultMessage}
                            </span>
                          )}
                        </td>

                        <td className={styles.actionsCell}>
                          <button
                            type="button"
                            className={`${styles.detailsButton} ${styles.viewButton}`}
                            aria-label={`${messages.details}: ${item.code}`}
                            title={messages.details}
                            onClick={() =>
                              router.push(
                                `/dashboard/all-participations/details?id=${item.id}`,
                              )
                            }
                          >
                            <Eye size={17} strokeWidth={1.8} />
                          </button>

                          <button
                            type="button"
                            className={`${styles.detailsButton} ${styles.editButton}`}
                            aria-label={`${messages.edit}: ${item.code}`}
                            title={messages.edit}
                            disabled={!isEditAllowed}
                            onClick={() =>
                              router.push(`/dashboard/participation/?id=${item.id}`)
                            }
                          >
                            <Pencil size={17} strokeWidth={1.8} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
