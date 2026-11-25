"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import styles from "./AwardTimelinePage.module.css";
import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import {
  getTimeline,
  type Season,
} from "@/services/site/timeline";

type TimelineMessages = {
  eyebrow: string;
  title: string;
  home: string;
  introLine1: string;
  introHighlight1: string;
  introLine2: string;
  introHighlight2: string;
  introLine3: string;
  introHighlight3: string;
  error: string;
  retry: string;
  empty: string;
  stages: string[];
  stageTitles: string[];
};

type TimelineItem = {
  id: number;
  date: string;
  label: string;
  title: string;
};

export default function AwardTimelinePage() {
  const { locale } = useLanguage();

  const messages = locale === "ar" ? arMessages : enMessages;
  const t = messages.timeline as TimelineMessages;
  const isArabic = locale === "ar";

  const [season, setSeason] = useState<Season | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function fetchTimeline() {
      setIsLoading(true);
      setError(false);

      try {
        const data = await getTimeline(locale);

        if (isMounted) {
          setSeason(data);
        }
      } catch (err) {
        console.error("Failed to load timeline:", err);

        if (isMounted) {
          setSeason(null);
          setError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void fetchTimeline();

    return () => {
      isMounted = false;
    };
  }, [locale, retryKey]);

  const retry = () => {
    setRetryKey((current) => current + 1);
  };

  const formatDate = (date: string) => {
    if (!date) return null;

    const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(date);

    if (!match) return null;

    const [, year, month, day] = match;

    const parsedDate = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
    );

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.getFullYear() !== Number(year) ||
      parsedDate.getMonth() !== Number(month) - 1 ||
      parsedDate.getDate() !== Number(day)
    ) {
      return null;
    }

    return {
      day: new Intl.DateTimeFormat(
        isArabic ? "ar" : "en",
        { day: "2-digit" },
      ).format(parsedDate),
      month: new Intl.DateTimeFormat(
        isArabic ? "ar" : "en",
        { month: "long" },
      ).format(parsedDate),
      year: new Intl.DateTimeFormat(
        isArabic ? "ar" : "en",
        {
          year: "numeric",
          calendar: "gregory",
        },
      ).format(parsedDate),
    };
  };

  const timelineItems: TimelineItem[] = season
    ? [
      {
        id: 1,
        date: season.startDate,
        label: t.stages?.[0] ?? "",
        title: t.stageTitles?.[0] ?? "",
      },
      {
        id: 2,
        date: season.endDate,
        label: t.stages?.[1] ?? "",
        title: t.stageTitles?.[1] ?? "",
      },
      {
        id: 3,
        date: season.closeDate,
        label: t.stages?.[2] ?? "",
        title: t.stageTitles?.[2] ?? "",
      },
    ].filter((item) => Boolean(item.date))
  : [];

  return (
    <main className={styles.page} dir={isArabic ? "rtl" : "ltr"}>
      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            {/* <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{t.eyebrow}</span>
            </div> */}

            <h1>{t.title}</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">{t.home}</Link>
              <span>/</span>
              <span>{t.title}</span>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.intro}>
        <div className={styles.introInner}>
          {isLoading ? (
            <div
              className={`${styles.introStatement} ${styles.introSkeleton}`}
              aria-hidden="true"
            >
              <span className={styles.skeletonLine} />
              <span className={styles.skeletonLine} />
              <span className={styles.skeletonLine} />
            </div>
          ) : (
            <div className={styles.introStatement}>
              {season?.name && <p>{season.name}</p>}
            </div>
          )}
        </div>
      </section>

      <section className={styles.timelineSection}>
        <div className={styles.timelineInner}>
          {isLoading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <article
                key={`timeline-skeleton-${index}`}
                className={`${styles.milestone} ${
                  index % 2 === 1 ? styles.milestoneReverse : ""
                } ${styles.milestoneSkeleton}`}
                aria-hidden="true"
              >
                <div className={styles.milestoneDate}>
                  <span
                    className={`${styles.skeletonBlock} ${styles.skeletonMonth}`}
                  />
                  <span
                    className={`${styles.skeletonBlock} ${styles.skeletonDay}`}
                  />
                  <span
                    className={`${styles.skeletonBlock} ${styles.skeletonYear}`}
                  />
                </div>

                <div className={styles.milestoneContent}>
                  <span
                    className={`${styles.skeletonBlock} ${styles.skeletonLabel}`}
                  />
                  <span
                    className={`${styles.skeletonBlock} ${styles.skeletonTitle}`}
                  />
                  <span
                    className={`${styles.skeletonBlock} ${styles.skeletonTitleShort}`}
                  />
                </div>
              </article>
            ))
          ) : error ? (
            <div className={styles.timelineError} role="alert">
              <p>{t.error}</p>

              <button type="button" onClick={retry}>
                {t.retry}
              </button>
            </div>
          ) : timelineItems.length === 0 ? (
            <div className={styles.timelineError} role="status">
              <p>{t.empty}</p>
            </div>
          ) : (
            timelineItems.map((item, index) => {
              const dateParts = formatDate(item.date);

              if (!dateParts) return null;

              return (
                <article
                  key={item.id}
                  className={`${styles.milestone} ${
                    index % 2 === 1 ? styles.milestoneReverse : ""
                  }`}
                >
                  <div className={styles.milestoneDate}>
                    <span className={styles.day}>
                      {dateParts.day}
                    </span>

                    <span className={styles.month}>
                      {dateParts.month}
                    </span>

                    <span className={styles.year}>
                      {dateParts.year}
                    </span>
                  </div>

                  <div className={styles.milestoneContent}>
                    <span className={styles.milestoneLabel}>
                      {item.label}
                    </span>

                    <h2>{item.title}</h2>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}