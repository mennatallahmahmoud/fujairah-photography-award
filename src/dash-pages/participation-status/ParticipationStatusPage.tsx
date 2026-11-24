"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import {
  Award,
  Check,
  Clock3,
  FileText,
  Medal,
  Trophy,
  XCircle,
} from "lucide-react";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import {
  getParticipationStatus,
  type ParticipationStatusItem,
} from "@/services/dashboard/participation-status";

import {
  getAwardProgress,
  type AwardProgress,
} from "@/services/dashboard/award-progress";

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

const STAGE_COUNT = 5;

function formatDate(value: string | null, locale: Locale): string {
  if (!value) return "";

  const normalizedValue =
    value.includes(" ") && !value.includes("T")
      ? value.replace(" ", "T")
      : value;

  const date = new Date(normalizedValue);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(
    locale === "ar" ? "ar-EG" : "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  ).format(date);
}

function isActiveFlag(value: string | null | undefined): boolean {
  return value?.trim().toLowerCase() === "yes";
}

function getCurrentStage(
  progress: AwardProgress | null,
): number | null {
  if (!progress) return null;

  if (isActiveFlag(progress.winners)) return 5;

  if (isActiveFlag(progress.judging)) return 3;

  if (isActiveFlag(progress.screening)) return 2;

  return 1;
}

function getParticipationOutcome(
  item: ParticipationStatusItem,
): ParticipationOutcome {
  const isConfirmed = isActiveFlag(item.winnersConfirmed);

  if (!isConfirmed) {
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

function getOutcomeMessage(
  outcome: ParticipationOutcome,
  messages: Messages,
): string {
  if (outcome === "unavailable") {
    return messages.unavailable;
  }

  return messages.results[outcome];
}

function getOutcomeClass(outcome: ParticipationOutcome): string {
  switch (outcome) {
    case "firstPlace":
    case "firstPlaceBestWork":
      return styles.resultFirstPlace;

    case "secondPlace":
      return styles.resultSecondPlace;

    case "thirdPlace":
      return styles.resultThirdPlace;

    case "unavailable":
    case "notSelected":
    default:
      return styles.resultNotSelected;
  }
}

function getOutcomeCardClass(outcome: ParticipationOutcome): string {
  switch (outcome) {
    case "firstPlace":
    case "firstPlaceBestWork":
      return styles.participationCardFirstPlace;

    case "secondPlace":
      return styles.participationCardSecondPlace;

    case "thirdPlace":
      return styles.participationCardThirdPlace;

    default:
      return "";
  }
}

function OutcomeIcon({ outcome }: { outcome: ParticipationOutcome }) {
  switch (outcome) {
    case "firstPlace":
    case "firstPlaceBestWork":
      return <Trophy size={16} strokeWidth={2.2} aria-hidden="true" />;

    case "secondPlace":
      return <Medal size={15} strokeWidth={2.2} aria-hidden="true" />;

    case "thirdPlace":
      return <Award size={15} strokeWidth={2.2} aria-hidden="true" />;

    case "unavailable":
    case "notSelected":
    default:
      return <XCircle size={14} strokeWidth={2} aria-hidden="true" />;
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

  // Individual participation data for the table.
  const [participations, setParticipations] = useState<
    ParticipationStatusItem[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // General competition progress for the top progress bar.
  const [awardProgress, setAwardProgress] =
    useState<AwardProgress | null>(null);
  const [progressLoading, setProgressLoading] = useState(true);
  const [progressError, setProgressError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadAwardProgress() {
      setProgressLoading(true);
      setProgressError(false);

      try {
        const data = await getAwardProgress();

        if (active) {
          setAwardProgress(data);
        }
      } catch (err) {
        console.error("Failed to load award progress:", err);

        if (active) {
          setAwardProgress(null);
          setProgressError(true);
        }
      } finally {
        if (active) {
          setProgressLoading(false);
        }
      }
    }

    loadAwardProgress();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadParticipations() {
      setLoading(true);
      setError(false);

      try {
        const data = await getParticipationStatus(locale);

        if (active) {
          setParticipations(data);
        }
      } catch (err) {
        console.error("Failed to load participation status:", err);

        if (active) {
          setError(true);
          setParticipations([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadParticipations();

    return () => {
      active = false;
    };
  }, [locale]);

  const currentStage = getCurrentStage(awardProgress);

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

        {/* GENERAL COMPETITION PROGRESS */}
        <section
          className={styles.progressCard}
          aria-labelledby="subscription-progress-title"
          aria-busy={progressLoading}
        >
          <h2
            id="subscription-progress-title"
            className={styles.sectionTitle}
          >
            {messages.progressTitle}
          </h2>

          {progressError && (
            <p className={styles.description} role="alert">
              {messages.unavailable}
            </p>
          )}

          <div className={styles.progressTrack}>
            {messages.stages.map((stage, index) => {
              const stageNumber = index + 1;

              const hasProgress =
                !progressLoading &&
                !progressError &&
                currentStage !== null;

              const isCurrent =
                hasProgress && stageNumber === currentStage;

              const isCompleted =
                hasProgress &&
                currentStage !== null &&
                stageNumber < currentStage;

              const isReached = isCompleted || isCurrent;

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
                    {isCompleted || isCurrent ? (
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
              {Array.from(
                { length: STAGE_COUNT - 1 },
                (_, index) => {
                  const nextStageNumber = index + 2;

                  const completed =
                    !progressLoading &&
                    !progressError &&
                    currentStage !== null &&
                    nextStageNumber <= currentStage;

                  return (
                    <span
                      key={index}
                      className={[
                        styles.progressLine,
                        completed
                          ? styles.progressLineCompleted
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    />
                  );
                },
              )}
            </div>
          </div>
        </section>

        {/* USER'S INDIVIDUAL PARTICIPATIONS */}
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
              {participations.length}
            </span>
          </div>

          {loading ? (
            <div className={styles.emptyState} aria-live="polite">
              <Clock3 size={23} />
              <p>{messages.unavailable}</p>
            </div>
          ) : error ? (
            <div className={styles.emptyState} role="alert">
              <FileText size={23} />
              <p>{messages.unavailable}</p>
            </div>
          ) : participations.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.stateIcon}>
                <FileText size={23} />
              </div>

              <p>{messages.noParticipations}</p>
            </div>
          ) : (
            <div className={styles.participationsList}>
              {participations.map((item, index) => {
                const outcome = getParticipationOutcome(item);
                const outcomeClass = getOutcomeClass(outcome);
                const cardOutcomeClass = getOutcomeCardClass(outcome);
                const resultMessage = getOutcomeMessage(outcome, messages);

                return (
                  <article
                    key={item.id}
                    className={[
                      styles.participationCard,
                      cardOutcomeClass,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <div className={styles.participationHeader}>
                      <span className={styles.participationIndex}>
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className={styles.participationCode}>
                        {item.code || messages.unavailable}
                      </span>
                    </div>

                    <div className={styles.detailsTable}>
                      <div className={styles.detailRow}>
                        <span className={styles.detailLabel}>
                          {messages.participationNumber}
                        </span>

                        <span className={styles.detailValue}>
                          {item.code || messages.unavailable}
                        </span>
                      </div>

                      <div className={styles.detailRow}>
                        <span className={styles.detailLabel}>
                          {messages.topic}
                        </span>

                        <span className={styles.detailValue}>
                          {item.topic?.name || messages.unavailable}
                        </span>
                      </div>

                      <div className={styles.detailRow}>
                        <span className={styles.detailLabel}>
                          {messages.date}
                        </span>

                        <span className={styles.detailValue}>
                          {formatDate(item.submittedAt, locale) ||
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
                            outcomeClass,
                          ]
                            .filter(Boolean)
                            .join(" ")}
                        >
                          <OutcomeIcon outcome={outcome} />

                          <span>{resultMessage}</span>
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}