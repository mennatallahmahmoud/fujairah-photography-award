
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";

import styles from "./AwardCategories.module.css";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import {
  getCategories,
  type AwardCategory,
} from "@/services/site/categories";

function CategorySkeleton() {
  return (
    <div className={styles.skeletonCard} aria-hidden="true">
      <div className={styles.skeletonImage} />

      <div className={styles.skeletonInfo}>
        <div className={`${styles.skeletonBlock} ${styles.skeletonType}`} />
        <div className={`${styles.skeletonBlock} ${styles.skeletonTitle}`} />

        <div className={`${styles.skeletonBlock} ${styles.skeletonDescription}`} />
        <div className={`${styles.skeletonBlock} ${styles.skeletonDescription}`} />
        <div
          className={`${styles.skeletonBlock} ${styles.skeletonDescription} ${styles.skeletonDescriptionShort}`}
        />

        <div className={styles.skeletonPrizes}>
          <div className={`${styles.skeletonBlock} ${styles.skeletonPrize}`} />
          <div className={`${styles.skeletonBlock} ${styles.skeletonPrize}`} />
          <div className={`${styles.skeletonBlock} ${styles.skeletonPrize}`} />
        </div>

        <div className={`${styles.skeletonBlock} ${styles.skeletonButton}`} />
      </div>
    </div>
  );
}

export default function AwardCategories() {
  const { locale } = useLanguage();
  const isArabic = locale === "ar";

  const messages = isArabic ? arMessages : enMessages;
  const t = messages.homeCategories;

  const [categories, setCategories] = useState<AwardCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const sectionRef = useRef<HTMLElement | null>(null);
  const categoryRefs = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      setIsLoading(true);
      setError(null);

      try {
        const result = await getCategories(
          isArabic ? "ar" : "en",
          controller.signal,
        );

        setCategories(result);
        
      } catch (requestError) {
        if (
          requestError instanceof Error &&
          requestError.name === "AbortError"
        ) {
          return;
        }

        setCategories([]);
        setError(
          isArabic
            ? "تعذّر تحميل فئات الجائزة. يُرجى المحاولة مرة أخرى."
            : "Unable to load award categories. Please try again.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadCategories();

    return () => controller.abort();
  }, [isArabic]);

  // Animate categories after the API data has loaded.
  useEffect(() => {
    if (isLoading || error || categories.length === 0) {
      return;
    }

    const section = sectionRef.current;
    const categoryElements = categoryRefs.current.filter(Boolean);

    if (!section || categoryElements.length === 0) {
      return;
    }

    gsap.set(categoryElements, {
      opacity: 0,
      y: 60,
    });

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          return;
        }

        gsap.to(categoryElements, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.18,
        });

        observer.unobserve(section);
      },
      {
        threshold: 0.12,
      },
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      gsap.killTweensOf(categoryElements);
    };
  }, [categories, isLoading, error]);

  function truncateDescription(description: string, maxLength = 60) {
    const doc = new DOMParser().parseFromString(description, "text/html");
    const text = doc.body.textContent?.trim() ?? "";

    if (text.length <= maxLength) return text;

    const truncated = text.slice(0, maxLength);
    const lastSpace = truncated.lastIndexOf(" ");

    return `${truncated
      .slice(0, lastSpace > 0 ? lastSpace : maxLength)
      .trimEnd()}...`;
  }

  return (
    <section
      ref={sectionRef}
      id="award-categories"
      className={styles.section}
    >
      <div className={styles.noise} aria-hidden="true" />
      <div className={styles.grid} aria-hidden="true" />
      <div className={styles.glow} aria-hidden="true" />

      {/* Heading */}
      <div className="relative z-10 mx-auto mb-4 flex w-full max-w-[1400px] flex-col gap-2 px-6 md:mb-6 lg:px-10">
        <h2 className="text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-white md:text-4xl lg:text-5xl">
          {t.headingLine}
        </h2>
        {categories[0]?.season && (
          <span className="block mt-1 text-xl font-semibold text-[#ee6c4d] md:text-2xl">
            {categories[0].season}
          </span>
        )}
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className={styles.categoriesContainer}>
          <div className={styles.categoriesGrid}>
            {Array.from({ length: 3 }).map((_, index) => (
              <CategorySkeleton key={index} />
            ))}
          </div>
        </div>
      )}

      {/* Error and Empty States */}
      {!isLoading && (error || categories.length === 0) && (
        <div
          className="mx-auto flex min-h-32 w-full max-w-[1400px] items-center justify-center px-6 text-center text-sm text-white/65"
          role={error ? "alert" : "status"}
          aria-live="polite"
        >
          {error
            ? error
            : isArabic
              ? "لا توجد فئات متاحة حاليًا."
              : "No award categories are currently available."}
        </div>
      )}

      {/* Categories */}
      {!isLoading && !error && categories.length > 0 && (
        <div className={styles.categoriesContainer}>
          <div className={styles.categoriesGrid}>
            {categories.map((category, index) => {
              const isMain = index === 0;
              const isGlobal =
                categories.length > 1 &&
                index === categories.length - 1;

              const detailsHref = `/award/categories/details/?id=${category.id}`;

              return (
                <div
                  key={category.id}
                  ref={(element) => {
                    if (element) {
                      categoryRefs.current[index] = element;
                    }
                  }}
                  className={styles.categoryItem}
                >
                  {/* Image Box */}
                  <div className={styles.imageBox}>
                    {category.image ? (
                      <Image
                        src={category.image}
                        alt={category.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className={styles.categoryImage}
                      />
                    ) : (
                      <div className={styles.imageFallback}>
                        {isArabic
                          ? "الصورة غير متاحة"
                          : "Image unavailable"}
                      </div>
                    )}

                    {/* Season */}
                    {/* <div className={styles.seasonBadge}>
                      {category.season.toUpperCase()}
                    </div> */}
                  </div>

                  {/* Information Card */}
                  <article
                    className={`${styles.infoCard} ${
                      isMain
                        ? styles.mainCard
                        : isGlobal
                          ? styles.globalCard
                          : styles.defaultCard
                    }`}
                  >
                    {/* Category Info */}
                    <div className={styles.categoryHeader}>
                      {/* <div className={styles.categoryType}>
                        {category.type}
                      </div> */}

                      <div className={styles.categoryTitleRow}>
                        <Link href={detailsHref}>
                          {t.axisBadges[index] && (
                            <span className={styles.axisBadge}>
                              {t.axisBadges[index]}
                            </span>
                          )}
                          <h3 className={styles.categoryTitle}>
                            {category.title}
                          </h3>
                          
                        </Link>

                        {/* <span className={styles.cardSeason}>
                          {category.season.toUpperCase()}
                        </span> */}
                      </div>
                    </div>

                    {/* Description */}
                    {/* <div className={styles.description}>
                      {truncateDescription(category.description)}
                    </div> */}

                    {/* Prizes */}
                    <div className={styles.prizesSection}>
                      <div className={styles.prizesHeading}>
                        <span>{t.prizes}</span>
                        <span className={styles.prizesLine} />
                      </div>

                      <div className={styles.prizesList}>
                        {category.prizes.map((prize) => (
                          <div
                            key={prize.place}
                            className={styles.prizeRow}
                          >
                            <div className={styles.prizePlace}>
                              <span className={styles.prizeDot} />
                              <span>{prize.place}</span>
                            </div>

                            <span className={styles.prizeAmount}>
                              {Number(prize.amount).toLocaleString("en-US")}{" "}
                              <span className={styles.currency}>
                                {index === 2
                                  ? t.currencies.usd
                                  : t.currencies.aed}
                              </span>
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Apply */}
                      <Link
                        href={detailsHref}
                        onPointerDown={(event) => {
                          event.stopPropagation();
                        }}
                        className={styles.applyLink}
                      >
                        <span>{t.applyNow}</span>

                        <span
                          className={`${styles.applyArrow} ${
                            isArabic ? styles.rtlArrow : ""
                          }`}
                        >
                          →
                        </span>
                      </Link>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
