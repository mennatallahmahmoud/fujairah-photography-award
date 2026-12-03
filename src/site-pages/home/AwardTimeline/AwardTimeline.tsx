
"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

import styles from "./AwardTimeline.module.css";
import { getTimeline } from "@/services/site/timeline";
import type { Season } from "@/services/site/timeline";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

type TimelineMessages = {
  backgroundText: string;
  eyebrow: string;
  heading: string;
  description: string;
  loading: string;
  error: string;
  retry: string;
  empty: string;
  stages: string[];
};

type TimelineStage = {
  id: number;
  date: string;
  label: string;
};

export default function AwardTimeline() {
  const sectionRef = useRef<HTMLElement | null>(null);

  const { locale } = useLanguage();
  const isArabic = locale === "ar";

  const messages = isArabic ? arMessages : enMessages;
  const t = messages.homeTimeline as TimelineMessages;

  const [season, setSeason] = useState<Season | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [today, setToday] = useState(() => new Date());

  useEffect(() => {
    const updateToday = () => {
      setToday(new Date());
    };

    updateToday();

    const interval = window.setInterval(
      updateToday,
      60_000,
    );

    return () => window.clearInterval(interval);
  }, []);

  const stageDates = season
    ? [
        season.startDate,
        season.endDate,
        season.closeDate,
      ]
    : [];

  const activeIndex = stageDates.reduce(
    (currentIndex, date, index) => {
      if (!date) return currentIndex;

      const [year, month, day] = date.split("-").map(Number);

      const stageDate = new Date(year, month - 1, day);
      stageDate.setHours(0, 0, 0, 0);

      const currentDate = new Date(today);
      currentDate.setHours(0, 0, 0, 0);

      return currentDate >= stageDate
        ? index
        : currentIndex;
    },
    -1,
  );

  useEffect(() => {
    let cancelled = false;

    const fetchTimeline = async () => {
      setIsLoading(true);
      setHasError(false);

      try {
        const data = await getTimeline(locale);

        if (cancelled) return;

        setSeason(data);
      } catch (error) {
        if (cancelled) return;

        console.error("Failed to load award timeline:", error);
        setSeason(null);
        setHasError(true);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchTimeline();

    return () => {
      cancelled = true;
    };
  }, [locale, retryCount]);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        section.classList.toggle(
          styles.isVisible,
          entry.isIntersecting,
        );
      },
      {
        threshold: 0.35,
      },
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  const formatDate = (date: string) => {
    if (!date) return "";

    const parts = date.split("-");

    if (parts.length !== 3) return date;

    const [year, month, day] = parts;

    if (!year || !month || !day) return date;

    const parsedDate = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
    );

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return new Intl.DateTimeFormat(
      isArabic ? "ar" : "en",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
        calendar: "gregory",
      },
    ).format(parsedDate);
  };

  const formatMonthYear = (date: string) => {
    if (!date) return "";

    const [year, month] = date.split("-");

    if (!year || !month) return date;

    const parsedDate = new Date(
      Number(year),
      Number(month) - 1,
      1,
    );

    return new Intl.DateTimeFormat(
      isArabic ? "ar" : "en",
      {
        month: "long",
        year: "numeric",
        calendar: "gregory",
      },
    ).format(parsedDate);
  };

  const stages: TimelineStage[] = season
    ? [
        {
          id: 1,
          date: season.startDate,
          label: t.stages?.[0] ?? "",
        },
        {
          id: 2,
          date: season.endDate,
          label: t.stages?.[1] ?? "",
        },
        {
          id: 3,
          date: season.closeDate,
          label: t.stages?.[2] ?? "",
        },
      ]
    : [];

  const getTimelineStyle = (
    itemCount: number,
  ): CSSProperties => {
    const safeCount = Math.max(itemCount, 1);

    
  const progress =
    activeIndex < 0
      ? 0
      : safeCount <= 1
        ? 100
        : activeIndex >= safeCount - 1
          ? 100
          : ((activeIndex + 0.5) / (safeCount - 1)) * 100;

    return {
      "--item-count": safeCount,
      "--timeline-inset": `${50 / safeCount}%`,
      "--active-progress": `${progress}%`,
    } as CSSProperties;
  };

  const getMarkerClass = (index: number) => {
    if (index < activeIndex) {
      return styles.completedMarker;
    }

    if (index === activeIndex) {
      return styles.activeMarker;
    }

    return "";
  };

  const renderSkeleton = () => (
    <div
      className={styles.timeline}
      aria-label={t.loading}
      style={getTimelineStyle(3)}
    >
      <div className={styles.timelineTrack}>
        <div className={styles.timelineProgress} />
      </div>

      {[0, 1, 2].map((index) => (
        <article
          key={index}
          className={`${styles.timelineItem} ${
            index % 2 === 0
              ? styles.itemTop
              : styles.itemBottom
          }`}
          style={
            {
              "--item-index": index,
            } as CSSProperties
          }
        >
          <div
            className={`${styles.itemMarker} ${getMarkerClass(index)}`}
          >
            <span />
          </div>

          <div className={styles.itemContent}>
            <div className={styles.skeletonDate} />
            <div className={styles.skeletonLabel} />
          </div>
        </article>
      ))}
    </div>
  );

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      data-page-layer="background"
      dir={isArabic ? "rtl" : "ltr"}
      aria-busy={isLoading}
    >
      <div className={styles.noise} />
      <div className={styles.grid} />
      <div className={styles.glow} />

      {/* <div className={styles.backgroundText} aria-hidden="true">
        {t.backgroundText}
      </div> */}

      <div
        className={styles.content}
        data-page-layer="content"
      >
        <header className={styles.header}>
          {/* <div className={styles.eyebrow}>
            <span className={styles.eyebrowLine} />

            <span className="text-[#ee6c4d]">
              {t.eyebrow}
            </span>
          </div> */}

          <h2 className="text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-white md:text-4xl lg:text-5xl">
            {t.heading}
          </h2>

            {(isArabic ? season?.name : season?.name_en) && (
              <span className="block mt-3 text-xl font-semibold text-[#ee6c4d] md:text-2xl">
                {isArabic ? season?.name : season?.name_en}
              </span>
            )}

          <p className="mx-auto max-w-sm text-xs leading-6 text-[#ffffff52] md:text-sm md:leading-7">
            {t.description}
          </p>
        </header>

        {isLoading ? (
          renderSkeleton()
        ) : hasError ? (
          <div className={styles.statusMessage} role="alert">
            <p>{t.error}</p>

            <button
              type="button"
              className={styles.retryButton}
              onClick={() =>
                setRetryCount((count) => count + 1)
              }
            >
              {t.retry}
            </button>
          </div>
        ) : stages.length === 0 ? (
          <div className={styles.statusMessage} role="status">
            <p>{t.empty}</p>
          </div>
        ) : (
          <div
            className={styles.timeline}
            style={getTimelineStyle(stages.length)}
          >
            <div className={styles.timelineTrack}>
              <div className={styles.timelineProgress} />
            </div>

            {stages.map((item, index) => (
              <article
                className={`${styles.timelineItem} ${
                  index % 2 === 0
                    ? styles.itemTop
                    : styles.itemBottom
                }`}
                key={item.id}
                style={
                  {
                    "--item-index": index,
                  } as CSSProperties
                }
              >
                <div
                  className={`${styles.itemMarker} ${getMarkerClass(index)}`}
                >
                  <span />
                </div>

                <div className={styles.itemContent}>
                  <span className={styles.date}>
                      {index === 2
                        ? formatMonthYear(item.date)
                        : formatDate(item.date)}
                  </span>

                  <span className={styles.label}>
                    {item.label}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
