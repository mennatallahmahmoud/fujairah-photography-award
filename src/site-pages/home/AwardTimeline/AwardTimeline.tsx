"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

import styles from "./AwardTimeline.module.css";
import { getTimeline } from "@/services/timeline";
import type { TimelineItem } from "@/services/timeline";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import { imagePath } from "@/services/imagePath";

type TimelineMessages = {
  backgroundText: string,
  eyebrow: string;
  heading: string;
  description: string;
  loading: string;
  error: string;
  retry: string;
  empty: string;
};

export default function AwardTimeline() {
  const sectionRef = useRef<HTMLElement | null>(null);

  const { locale } = useLanguage();
  const isArabic = locale === "ar";

  const messages = isArabic ? arMessages : enMessages;
  const t = messages.homeTimeline as TimelineMessages;

  const [items, setItems] = useState<TimelineItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const fetchTimeline = async () => {
      try {
        const data = await getTimeline(locale);

        if (cancelled) return;

        setItems(Array.isArray(data) ? data : []);
        setHasError(false);
      } catch (error) {
        if (cancelled) return;

        console.error("Failed to load award timeline:", error);
        setItems([]);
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

  const formatDate = (item: TimelineItem) => {
    return [item.day, item.month, item.year]
      .filter((value) => value != null && String(value).trim() !== "")
      .join(" ");
  };

  const renderSkeleton = () => (
    <div className={styles.timeline} aria-label={t.loading}>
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
        >
          <div className={styles.itemMarker}>
            <span />
          </div>

          <div className={styles.itemContent}>
            <div className={styles.skeletonDate} />
            <div className={styles.skeletonLabel} />
            <div className={styles.skeletonTitle} />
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

      <div className={styles.backgroundText} aria-hidden="true">
        {t.backgroundText}
      </div>

      <div
        className={styles.content}
        data-page-layer="content"
      >
        <header className={styles.header}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowLine} />

            <span className="text-[#ee6c4d]">
              {t.eyebrow}
            </span>
          </div>

          <h2 className="text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-white md:text-4xl lg:text-5xl">
            {t.heading}
          </h2>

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
              onClick={() => setRetryCount((count) => count + 1)}
            >
              {t.retry}
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className={styles.statusMessage} role="status">
            <p>{t.empty}</p>
          </div>
        ) : (
          <div className={styles.timeline}>
            <div className={styles.timelineTrack}>
              <div className={styles.timelineProgress} />
            </div>

            {items.map((item, index) => (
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
                <div className={styles.itemMarker}>
                  <span />
                </div>

                <div className={styles.itemContent}>
                  <span className={styles.date}>
                    {formatDate(item)}
                  </span>

                  <span className={styles.label}>
                    {item.label}
                  </span>

                  <h3>{item.title}</h3>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
