"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays } from "lucide-react";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { BASE_URL } from "@/services/api";
import {
  getEvents,
  type EventItem,
} from "@/services/site/events";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import styles from "./Events.module.css";

type Messages = {
  backgroundText: string;
  eyebrow: string;
  title: string;
  description: string;
  status: string;
  emptyTitle: string;
  emptyDescription: string;
  viewEventsLabel: string;
};

function getMessages(locale: "en" | "ar"): Messages {
  const messages = locale === "ar" ? arMessages : enMessages;
  return messages.homeEvents as Messages;
}

function getValidDateKey(value: string | null): string | null {
  if (!value) return null;

  const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/);

  if (!match) return null;

  const [, year, month, day] = match;
  const parsed = new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
  );

  if (
    parsed.getFullYear() !== Number(year) ||
    parsed.getMonth() !== Number(month) - 1 ||
    parsed.getDate() !== Number(day)
  ) {
    return null;
  }

  return `${year}-${month}-${day}`;
}

function formatEventDate(
  dateKey: string,
  locale: "en" | "ar",
): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return new Intl.DateTimeFormat(
    locale === "ar" ? "ar-AE" : "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  ).format(date);
}

function getImageUrl(path: string): string {
  const imagePath = path.trim();

  if (!imagePath) return "";

  if (/^(https?:)?\/\//i.test(imagePath) || imagePath.startsWith("data:")) {
    return imagePath;
  }

  const baseUrl = BASE_URL.replace(/\/+$/, "");
  const normalizedPath = imagePath.replace(/^\/+/, "");

  return `${baseUrl}/${normalizedPath}`;
}

async function getLatestWorkshops(
  locale: "en" | "ar",
): Promise<EventItem[]> {
  const result = await getEvents(locale, "workshop", 1);

  const uniqueEvents = Array.from(
    new Map(result.data.map((event) => [event.id, event])).values(),
  );

  return uniqueEvents
    .map((event) => ({
      event,
      dateKey: getValidDateKey(event.dateFrom),
    }))
    .sort((a, b) => {
      if (!a.dateKey && !b.dateKey) return 0;
      if (!a.dateKey) return 1;
      if (!b.dateKey) return -1;

      return b.dateKey.localeCompare(a.dateKey);
    })
    .slice(0, 3)
    .map(({ event }) => event);
}

function WorkshopSkeleton() {
  return (
    <div className={styles.workshopsGrid} aria-busy="true">
      {[1, 2, 3].map((item) => (
        <div className={styles.skeletonCard} key={item}>
          <div className={styles.skeletonImage} />
          <div className={styles.skeletonContent}>
            <span className={styles.skeletonLine} />
            <span className={styles.skeletonTitle} />
          </div>
        </div>
      ))}
    </div>
  );
}

function WorkshopCard({
  item,
  index,
  locale,
  dir,
  cardRef,
}: {
  item: EventItem;
  index: number;
  locale: "en" | "ar";
  dir: "ltr" | "rtl";
  cardRef: (element: HTMLElement | null) => void;
}) {
  const dateKey = getValidDateKey(item.dateFrom);
  const imagePath = item.images?.find(
    (image) => typeof image === "string" && image.trim().length > 0,
  );
  const imageUrl = imagePath ? getImageUrl(imagePath) : "";

  const detailsHref = `/events/workshops/details/?id=${item.id}`;

  return (
    <article className={styles.workshopCard} dir={dir} ref={cardRef}>
      <Link
        href={detailsHref}
        className={styles.cardLink}
        aria-label={item.title}
      >
        <div className={styles.imageWrap}>
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={item.title}
              fill
              unoptimized
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 33vw"
              className={styles.image}
            />
          ) : (
            <div className={styles.noImage}>
              <CalendarDays size={34} strokeWidth={1} />
            </div>
          )}

          <div className={styles.imageOverlay} />

          <span className={styles.imageIndex}>
            {String(index + 1).padStart(2, "0")}
          </span>

          <span className={styles.imageArrow} aria-hidden="true">
            {dir === "rtl" ? (
              <ArrowUpRight className={styles.rtlDiagonalArrow} size={19} />
            ) : (
              <ArrowUpRight size={19} />
            )}
          </span>
        </div>

        <div className={styles.cardContent}>
          <div className={styles.cardMeta}>
            {dateKey && (
              <time className={styles.date} dateTime={dateKey}>
                {formatEventDate(dateKey, locale)}
              </time>
            )}

            <span className={styles.metaLine} />
          </div>

          <div className={styles.titleRow}>
            <h3 className={styles.cardTitle}>{item.title}</h3>

            <span className={styles.titleArrow} aria-hidden="true">
              <ArrowRight size={18} />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export default function Events() {
  const { locale } = useLanguage();

  const currentLocale: "en" | "ar" =
    locale === "ar" ? "ar" : "en";

  const dir = currentLocale === "ar" ? "rtl" : "ltr";
  const messages = getMessages(currentLocale);

  const [workshops, setWorkshops] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<HTMLElement[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function fetchWorkshops() {
      setLoading(true);
      setError(false);

      try {
        const result = await getLatestWorkshops(currentLocale);

        if (!cancelled) {
          setWorkshops(result);
        }
      } catch (err) {
        if (!cancelled) {
          console.error(
            "Failed to fetch homepage workshops:",
            err,
          );
          setWorkshops([]);
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchWorkshops();

    return () => {
      cancelled = true;
    };
  }, [currentLocale, retryKey]);

  useEffect(() => {
    if (loading || error || workshops.length === 0) {
      return;
    }

    const section = sectionRef.current;
    const cards = cardRefs.current.filter(Boolean);

    if (!section || cards.length === 0) {
      return;
    }

    cards.forEach((card, index) => {
      gsap.set(card, {
        opacity: 0,
        x: index % 2 === 0 ? -120 : 120,
      });
    });

    let timeline: gsap.core.Timeline | null = null;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          return;
        }

        timeline = gsap.timeline();

        cards.forEach((card, index) => {
          timeline!.to(
            card,
            {
              opacity: 1,
              x: 0,
              duration: 0.9,
              ease: "power3.out",
            },
            index * 0.2,
          );
        });

        observer.unobserve(section);
      },
      {
        threshold: 0.15,
      },
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      timeline?.kill();

      gsap.set(cards, {
        clearProps: "opacity,transform",
      });
    };
  }, [workshops, loading, error]);

  return (
    <section className={styles.section} dir={dir} ref={sectionRef}>
      <div className={styles.noise} aria-hidden="true" />
      <div className={styles.grid} aria-hidden="true" />
      <div className={styles.glow} aria-hidden="true" />

      {/* <div className={styles.backgroundText} aria-hidden="true">
        {messages.backgroundText}
      </div> */}

      <div className={styles.content}>
        <header className={styles.header}>
          <div className={styles.headingGroup}>
            {/* <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{messages.eyebrow}</span>
            </div> */}

            <h2 className={styles.title}>{messages.title}</h2>

            <p className={styles.description}>
              {messages.description}
            </p>
          </div>

          <Link
            href="/events/workshops"
            className={styles.viewAll}
          >
            <span>{messages.viewEventsLabel}</span>

            <span className={styles.viewAllArrow} aria-hidden="true">
              <ArrowRight
                className={dir === "rtl" ? styles.rtlArrow : undefined}
                size={17}
              />
            </span>
          </Link>
        </header>

        <div className={styles.workshopsContent}>
          {loading ? (
            <WorkshopSkeleton />
          ) : error ? (
            <div className={styles.stateMessage} role="alert">
              <h3>{messages.emptyTitle}</h3>
              <p>{messages.emptyDescription}</p>

              <button
                type="button"
                className={styles.retryButton}
                onClick={() => setRetryKey((value) => value + 1)}
              >
                {messages.viewEventsLabel}
              </button>
            </div>
          ) : workshops.length === 0 ? (
            <div className={styles.stateMessage}>
              <span className={styles.status}>
                <span className={styles.statusDot} />
                {messages.status}
              </span>

              <h3>{messages.emptyTitle}</h3>
              <p>{messages.emptyDescription}</p>
            </div>
          ) : (
            <div className={styles.workshopsGrid}>
              {workshops.map((item, index) => (
                <WorkshopCard
                  key={item.id}
                  item={item}
                  index={index}
                  locale={currentLocale}
                  dir={dir}
                  cardRef={(element) => {
                    if (element) {
                      cardRefs.current[index] = element;
                    }
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
