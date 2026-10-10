"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import styles from "./AwardTimelinePage.module.css";
import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import { getTimeline, type TimelineItem } from "@/services/timeline";

export default function AwardTimelinePage() {
  const { locale } = useLanguage();

  const messages = locale === "ar" ? arMessages : enMessages;
  const t = messages.timeline;
  const isArabic = locale === "ar";

  const [timelineItems, setTimelineItems] = useState<TimelineItem[]>([]);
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
          setTimelineItems(data);
        }
      } catch (err) {
        console.error("Failed to load timeline:", err);

        if (isMounted) {
          setError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchTimeline();

    return () => {
      isMounted = false;
    };
  }, [locale, retryKey]);

  const retry = () => {
    setRetryKey((current) => current + 1);
  };

  return (
    <main className={styles.page} dir={isArabic ? "rtl" : "ltr"}>
      {/* Page Header */}
      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{t.eyebrow}</span>
            </div>

            <h1>{t.title}</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">{t.home}</Link>
              <span>/</span>
              <span>{t.title}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Intro */}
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
              <p>
                {t.introLine1} <span>{t.introHighlight1}</span>
              </p>

              <p>
                {t.introLine2} <span>{t.introHighlight2}</span>
              </p>

              <p>
                {t.introLine3} <span>{t.introHighlight3}</span>
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Timeline */}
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
                <div className={styles.milestoneNumber}>
                  <span className={styles.skeletonBlock} />
                </div>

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
            <div className={styles.timelineError}>
              <p>{t.error}</p>

              <button type="button" onClick={retry}>
                {t.retry}
              </button>
            </div>
          ) : timelineItems.length === 0 ? (
            <div className={styles.timelineError}>
              <p>{t.empty}</p>
            </div>
          ) : (
            timelineItems.map((item, index) => {
              const day =
                item.day && item.day !== "0"
                  ? item.day.padStart(2, "0")
                  : "";

              return (
                <article
                  key={item.id}
                  className={`${styles.milestone} ${
                    index % 2 === 1 ? styles.milestoneReverse : ""
                  }`}
                >
                  <div className={styles.milestoneNumber}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                  </div>

                  <div className={styles.milestoneDate}>
                    {day && <span className={styles.day}>{day}</span>}

                    <span className={styles.month}>{item.month}</span>

                    <span className={styles.year}>{item.year}</span>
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
