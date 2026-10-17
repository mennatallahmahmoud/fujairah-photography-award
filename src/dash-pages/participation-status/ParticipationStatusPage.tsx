"use client";

import { useLocale } from "next-intl";
import { Check, Clock3, FileText } from "lucide-react";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import styles from "./ParticipationStatusPage.module.css";

type Locale = "en" | "ar";

type Messages = {
  title: string;
  description: string;
  progressTitle: string;
  stages: [string, string, string, string, string];
  participationsTitle: string;
  participationNumber: string;
  topic: string;
  date: string;
  result: string;
  unavailable: string;
  noParticipations: string;
  results: {
    pending: string;
    shortlisted: string;
    winner: string;
    notSelected: string;
  };
};

type Participation = {
  id: number;
  number: string;
  topic: string;
  date: string;
  result: "pending" | "shortlisted" | "winner" | "notSelected" | "";
};

/*
 * TEMPORARY PREVIEW DATA
 * Replace these values with the API response when the endpoint is ready.
 * currentStage: 1 = first stage, 5 = final stage.
 */
const PREVIEW_CURRENT_STAGE = 2;

const PREVIEW_PARTICIPATIONS: Participation[] = [
  {
    id: 1,
    number: "FPA-2026-001",
    topic: "Local",
    date: "2026-10-12",
    result: "pending",
  },
  {
    id: 2,
    number: "FPA-2026-002",
    topic: "International",
    date: "2026-10-14",
    result: "pending",
  },
];

const STAGE_COUNT = 5;

function formatDate(value: string, locale: Locale): string {
  if (!value) return "";

  const normalizedValue =
    value.includes(" ") && !value.includes("T")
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

function getResultLabel(
  result: Participation["result"],
  messages: Messages,
): string {
  if (!result) return messages.unavailable;

  return messages.results[result];
}

function getResultClass(result: Participation["result"]): string {
  switch (result) {
    case "winner":
      return styles.resultWinner;
    case "shortlisted":
      return styles.resultShortlisted;
    case "notSelected":
      return styles.resultNotSelected;
    case "pending":
      return styles.resultPending;
    default:
      return styles.resultDefault;
  }
}

export default function ParticipationStatusPage() {
  const currentLocale = useLocale();
  const locale: Locale = currentLocale === "ar" ? "ar" : "en";

  const messages = (
    locale === "ar"
      ? arMessages.dashboard.participationStatus
      : enMessages.dashboard.participationStatus
  ) as Messages;

  // Temporary values until the API is provided.
  const currentStage = Math.min(
    STAGE_COUNT,
    Math.max(1, PREVIEW_CURRENT_STAGE),
  );

  return (
    <main
      className={styles.page}
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      <div className={styles.container}>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.title}>{messages.title}</h1>
            <p className={styles.description}>
              {messages.description}
            </p>
          </div>
        </header>

        {/* SUBSCRIPTION PROGRESS */}
        <section
          className={styles.progressCard}
          aria-labelledby="subscription-progress-title"
        >
          <h2
            id="subscription-progress-title"
            className={styles.sectionTitle}
          >
            {messages.progressTitle}
          </h2>

          <div className={styles.progressTrack}>
            {messages.stages.map((stage, index) => {
              const stageNumber = index + 1;
              const isCompleted = stageNumber < currentStage;
              const isCurrent = stageNumber === currentStage;
              const isReached = stageNumber <= currentStage;

              return (
                <div
                  key={stageNumber}
                  className={styles.progressStep}
                  aria-current={isCurrent ? "step" : undefined}
                >
                  <div
                    className={[
                      styles.stepIndicator,
                      isCompleted ? styles.stepCompleted : "",
                      isCurrent ? styles.stepCurrent : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {isCompleted ? (
                      <Check size={16} strokeWidth={2.5} />
                    ) : (
                      <span>{stageNumber}</span>
                    )}
                  </div>

                  <p
                    className={[
                      styles.stepLabel,
                      isReached ? styles.stepLabelReached : "",
                      isCurrent ? styles.stepLabelCurrent : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {stage}
                  </p>
                </div>
              );
            })}

            <div className={styles.progressLines} aria-hidden="true">
              {Array.from({ length: STAGE_COUNT - 1 }, (_, index) => (
                <span
                  key={index}
                  className={[
                    styles.progressLine,
                    index + 1 < currentStage
                      ? styles.progressLineCompleted
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                />
              ))}
            </div>
          </div>
        </section>

        {/* PARTICIPATION DETAILS */}
        <section
          className={styles.participationsSection}
          aria-labelledby="participations-title"
        >
          <div className={styles.sectionHeader}>
            <h2
              id="participations-title"
              className={styles.sectionTitle}
            >
              {messages.participationsTitle}
            </h2>

            <span className={styles.count}>
              {PREVIEW_PARTICIPATIONS.length}
            </span>
          </div>

          {PREVIEW_PARTICIPATIONS.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.stateIcon}>
                <FileText size={23} />
              </div>
              <p>{messages.noParticipations}</p>
            </div>
          ) : (
            <div className={styles.participationsList}>
              {PREVIEW_PARTICIPATIONS.map((item, index) => (
                <article
                  key={item.id}
                  className={styles.participationCard}
                >
                  <div className={styles.participationHeader}>
                    <span className={styles.participationIndex}>
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className={styles.participationCode}>
                      {item.number || messages.unavailable}
                    </span>
                  </div>

                  <div className={styles.detailsTable}>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>
                        {messages.participationNumber}
                      </span>
                      <span className={styles.detailValue}>
                        {item.number || messages.unavailable}
                      </span>
                    </div>

                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>
                        {messages.topic}
                      </span>
                      <span className={styles.detailValue}>
                        {item.topic || messages.unavailable}
                      </span>
                    </div>

                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>
                        {messages.date}
                      </span>
                      <span className={styles.detailValue}>
                        {formatDate(item.date, locale) ||
                          messages.unavailable}
                      </span>
                    </div>

                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>
                        {messages.result}
                      </span>

                      <span
                        className={[
                          styles.resultBadge,
                          getResultClass(item.result),
                        ].join(" ")}
                      >
                        {item.result === "pending" && (
                          <Clock3 size={14} aria-hidden="true" />
                        )}
                        {getResultLabel(item.result, messages)}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}