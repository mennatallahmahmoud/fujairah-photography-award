
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { Eye, FileText, RefreshCw } from "lucide-react";

import {
  getAllParticipationRequest,
  type AllParticipationItem,
} from "@/services/dashboard/all-participation";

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
};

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

  // The API returns dates like "2026-10-12 13:21:16".
  // Convert the space separator to ISO format for consistent parsing.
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

  // Preserve unknown API statuses rather than guessing their meaning.
  return status;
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

  const [participations, setParticipations] = useState<
    AllParticipationItem[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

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
                          {status ? (
                            <span
                              className={`${styles.status} ${getStatusClass(status)}`}
                            >
                              <span className={styles.statusDot} />
                              {translateStatus(status, messages)}
                            </span>
                          ) : (
                            <span className={styles.unavailable}>
                              {messages.unavailable}
                            </span>
                          )}
                        </td>

                        <td className={styles.actionsCell}>
                          <button
                            type="button"
                            className={styles.detailsButton}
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
