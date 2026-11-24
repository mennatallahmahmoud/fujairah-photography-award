"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";

import styles from "./News.module.css";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { getNews, type NewsItem } from "@/services/site/news";
import { BASE_URL } from "@/services/api";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import { ArrowRight, ArrowUpRight } from "lucide-react";

type Messages = {
  backgroundText: string;
  eyebrow: string;
  title: string;
  viewAll: string;
  readMore: string;
  emptyTitle: string;
  emptyDescription: string;
  errorTitle: string;
  errorDescription: string;
  retry: string;
};

function getMessages(locale: "en" | "ar"): Messages {
  const messages = locale === "ar" ? arMessages : enMessages;
  return messages.homeNews as Messages;
}

function NewsSkeleton() {
  return (
    <div className={styles.newsGrid} aria-busy="true">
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

function NewsCard({
  item,
  index,
  messages,
  dir,
  cardRef,
}: {
  item: NewsItem;
  index: number;
  messages: Messages;
  dir: "ltr" | "rtl";
  cardRef: (element: HTMLElement | null) => void;
}) {
  const detailsHref = `/media/news/details/?id=${item.id}`;

  return (
    <article
      ref={cardRef}
      className={styles.newsCard}
      dir={dir}
    >
      <Link
        href={detailsHref}
        className={styles.cardLink}
        aria-label={`${messages.readMore}: ${item.title}`}
      >
        <div className={styles.imageWrap}>
          {item.image ? (
            <Image
              src={item.image}
              alt={item.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className={styles.image}
            />
          ) : (
            <div className={styles.noImage} />
          )}

          <div className={styles.imageOverlay} />

          <span className={styles.imageIndex}>
            {String(index + 1).padStart(2, "0")}
          </span>

          <span className={styles.imageArrow} aria-hidden="true">
            {dir === "rtl" ? (
              <ArrowUpRight
                className={styles.rtlDiagonalArrow}
                size={18}
              />
            ) : (
              <ArrowUpRight size={18} />
            )}
          </span>
        </div>

        <div className={styles.cardContent}>
          <div className={styles.cardMeta}>
            {item.date && (
              <time className={styles.date} dateTime={item.date}>
                {item.date}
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

export default function NewsSection() {
  const { locale } = useLanguage();

  const currentLocale: "en" | "ar" =
    locale === "ar" ? "ar" : "en";

  const dir = currentLocale === "ar" ? "rtl" : "ltr";
  const messages = getMessages(currentLocale);

  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<HTMLElement[]>([]);

  // Fetch homepage news.
  useEffect(() => {
    let cancelled = false;

    async function fetchNews() {
      setLoading(true);
      setError(false);

      try {
        
        const response = await fetch(
          `${BASE_URL}/api/v1/news?page=1&home=1${currentLocale === "en" ? "&lang=en" : ""}`,
          {
            cache: "no-store",
          },
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch homepage news: ${response.status}`);
        }

        const result = await response.json();


        if (!cancelled) {
          setNews(
            Array.isArray(result.data) ? result.data.slice(0, 3) : [],
          );
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to fetch homepage news:", err);
          setNews([]);
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchNews();

    return () => {
      cancelled = true;
    };
  }, [currentLocale, retryKey]);

  // Animate the three news cards upward when the section enters view.
  useEffect(() => {
    if (loading || error || news.length === 0) {
      return;
    }

    const section = sectionRef.current;
    const cards = cardRefs.current.slice(0, news.length).filter(Boolean);

    if (!section || cards.length === 0) {
      return;
    }

    gsap.set(cards, {
      opacity: 0,
      y: 100,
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
              y: 0,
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
  }, [news, loading, error]);

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      dir={dir}
    >
      <div className={styles.backgroundGrid} aria-hidden="true" />
      <div className={styles.backgroundGlow} aria-hidden="true" />

      <div className={styles.backgroundText} aria-hidden="true">
        {messages.backgroundText}
      </div>

      <div className={styles.content}>
        <header className={styles.header}>
          <div className={styles.headingGroup}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{messages.eyebrow}</span>
            </div>

            <h2 className={styles.title}>{messages.title}</h2>
          </div>

          <Link href="/media/news/" className={styles.viewAll}>
            <span>{messages.viewAll}</span>

            <span className={styles.viewAllArrow} aria-hidden="true">
              {dir === "rtl" ? (
                <ArrowRight
                  className={styles.rtlArrow}
                  size={17}
                />
              ) : (
                <ArrowRight size={17} />
              )}
            </span>
          </Link>
        </header>

        <div className={styles.newsContent}>
          {loading ? (
            <NewsSkeleton />
          ) : error ? (
            <div className={styles.stateMessage} role="alert">
              <h3>{messages.errorTitle}</h3>
              <p>{messages.errorDescription}</p>

              <button
                type="button"
                className={styles.retryButton}
                onClick={() => setRetryKey((value) => value + 1)}
              >
                {messages.retry}
              </button>
            </div>
          ) : news.length === 0 ? (
            <div className={styles.stateMessage}>
              <h3>{messages.emptyTitle}</h3>
              <p>{messages.emptyDescription}</p>
            </div>
          ) : (
            <div className={styles.newsGrid}>
              {news.map((item, index) => (
                <NewsCard
                  key={item.id}
                  item={item}
                  index={index}
                  messages={messages}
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
