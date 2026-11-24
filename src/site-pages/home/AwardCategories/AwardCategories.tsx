
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import styles from "./AwardCategories.module.css";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import {
  getCategories,
  type AwardCategory,
} from "@/services/site/categories";
import Link from "next/link";

function CategorySkeleton() {
  return (
    <div className={styles.skeletonCard} aria-hidden="true">
      <div className={styles.skeletonImage}>
        <div
          className={`${styles.skeletonBlock} ${styles.skeletonSeason}`}
        />
        <div
          className={`${styles.skeletonBlock} ${styles.skeletonAccent}`}
        />
      </div>

      <div className={styles.skeletonInfo}>
        <div
          className={`${styles.skeletonBlock} ${styles.skeletonType}`}
        />

        <div
          className={`${styles.skeletonBlock} ${styles.skeletonTitle}`}
        />

        <div
          className={`${styles.skeletonBlock} ${styles.skeletonDescription}`}
        />
        <div
          className={`${styles.skeletonBlock} ${styles.skeletonDescription}`}
        />
        <div
          className={`${styles.skeletonBlock} ${styles.skeletonDescription} ${styles.skeletonDescriptionShort}`}
        />

        <div className={styles.skeletonPrizes}>
          <div
            className={`${styles.skeletonBlock} ${styles.skeletonPrize}`}
          />
          <div
            className={`${styles.skeletonBlock} ${styles.skeletonPrize}`}
          />
          <div
            className={`${styles.skeletonBlock} ${styles.skeletonPrize}`}
          />
        </div>

        <div
          className={`${styles.skeletonBlock} ${styles.skeletonButton}`}
        />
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
  const desktopImageRefs = useRef<HTMLDivElement[]>([]);
  const desktopInfoRefs = useRef<HTMLElement[]>([]);
  const mobileCategoryRefs = useRef<HTMLDivElement[]>([]);

  // Adapt the desktop layout to the actual API response.
  const desktopColumns = Math.max(categories.length, 1);
  const desktopCardWidth =
    categories.length === 2 ? "48%" : "calc(100% / 3)";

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

    if (!section) {
      return;
    }

    const desktopImages = desktopImageRefs.current.filter(Boolean);
    const desktopInfo = desktopInfoRefs.current.filter(Boolean);
    const mobileCategories = mobileCategoryRefs.current.filter(Boolean);

    if (
      !desktopImages.length &&
      !desktopInfo.length &&
      !mobileCategories.length
    ) {
      return;
    }

    gsap.set(
      [...desktopImages, ...desktopInfo, ...mobileCategories],
      {
        opacity: 0,
        y: 100,
      },
    );

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          return;
        }

        const timeline = gsap.timeline();

        categories.forEach((_, index) => {
          const image = desktopImages[index];
          const info = desktopInfo[index];

          if (!image || !info) {
            return;
          }

          timeline.to(
            [image, info],
            {
              opacity: 1,
              y: 0,
              duration: 0.9,
              ease: "power3.out",
            },
            index === 0 ? 0 : index * 0.2,
          );
        });

        gsap.to(mobileCategories, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.2,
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
    };
  }, [categories, isLoading, error]);

  function truncateDescription(description: string, maxLength = 60) {
    const doc = new DOMParser().parseFromString(description, "text/html");
    const text = doc.body.textContent?.trim() ?? "";

    if (text.length <= maxLength) return text;

    const truncated = text.slice(0, maxLength);
    const lastSpace = truncated.lastIndexOf(" ");

    return `${truncated.slice(0, lastSpace > 0 ? lastSpace : maxLength).trimEnd()}...`;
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

      <div className={styles.backgroundText}>
        {t.backgroundText}
      </div>

      {/* Heading */}
      <div className="mx-auto mb-8 flex w-full max-w-[1500px] flex-col gap-4 px-6 md:mb-10 md:flex-row md:items-end md:justify-between lg:px-10 xl:px-14">
        <div>
          <span className="mb-3 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.24em] text-[#ee6c4d] md:text-sm">
            <span className="h-px w-7 bg-[#ee6c4d]" />
            {t.eyebrow}
          </span>

          <h2 className="text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-white md:text-4xl lg:text-5xl">
            {t.headingLine}
          </h2>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="mx-auto w-full">
          {/* Desktop skeleton */}
          <div className="hidden w-full md:block">
            <div
              className="grid w-full"
              style={{
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              }}
            >
              <div className={styles.skeletonImageOnly} />
              <div className={styles.skeletonImageOnly} />
              <div className={styles.skeletonImageOnly} />
            </div>

            <div className="relative z-10 mx-auto -mt-8 flex w-full max-w-[1400px] items-stretch justify-center gap-[10px] px-[40px]">
              <CategorySkeleton />
              <CategorySkeleton />
              <CategorySkeleton />
            </div>
          </div>

          {/* Mobile skeleton */}
          <div className="flex flex-col gap-8 px-5 md:hidden">
            <CategorySkeleton />
            <CategorySkeleton />
          </div>
        </div>
      )}

      {/* Error and Empty States */}
      {!isLoading && (error || categories.length === 0) && (
        <div
          className="mx-auto flex min-h-32 w-full max-w-[1500px] items-center justify-center px-6 text-center text-sm text-white/65"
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

      {!isLoading && !error && categories.length > 0 && (
        <>
          {/* Desktop Images */}
          <div className="hidden w-full md:block">
            <div
              className="grid w-full"
              style={{
                gridTemplateColumns: `repeat(${desktopColumns}, minmax(0, 1fr))`,
              }}
            >
              {categories.map((category, index) => (
                <div
                  key={category.id}
                  ref={(element) => {
                    if (element) {
                      desktopImageRefs.current[index] = element;
                    }
                  }}
                  className="group relative h-[200px] overflow-hidden lg:h-[230px]"
                >
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.title}
                      fill
                      sizes={`${100 / desktopColumns}vw`}
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#19154f] px-6 text-center text-sm text-white/60">
                      {isArabic
                        ? "الصورة غير متاحة"
                        : "Image unavailable"}
                    </div>
                  )}

                  <div className="absolute inset-0 bg-[#19154f]/15 transition-opacity duration-500 group-hover:bg-[#19154f]/5" />

                  {/* Season */}
                  <div className="absolute left-5 top-5">
                    <span className="inline-flex rounded-full border border-white/25 bg-black/15 px-3 py-1.5 text-[12px] font-semibold tracking-[0.2em] text-white backdrop-blur-sm">
                      {category.season.toUpperCase()}
                    </span>
                  </div>

                  {/* Accent */}
                  <div className="absolute bottom-5 left-5 h-1 w-10 bg-[#ee6c4d] transition-all duration-500 group-hover:w-16" />
                </div>
              ))}
            </div>
          </div>

          {/* Mobile Categories */}
          <div className="flex flex-col gap-8 px-5 md:hidden">
            {categories.map((category, index) => {
              const isMain = index === 0;
              const isGlobal =
                categories.length > 1 &&
                index === categories.length - 1;

              return (
                <div
                  key={category.id}
                  ref={(element) => {
                    if (element) {
                      mobileCategoryRefs.current[index] = element;
                    }
                  }}
                  className="flex flex-col"
                >
                  {/* Image */}
                  <div className="group relative h-[240px] w-full overflow-hidden">
                    {category.image ? (
                      <Image
                        src={category.image}
                        alt={category.title}
                        fill
                        sizes="100vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-[#19154f] px-6 text-center text-sm text-white/60">
                        {isArabic
                          ? "الصورة غير متاحة"
                          : "Image unavailable"}
                      </div>
                    )}

                    <div className="absolute inset-0 bg-[#19154f]/15 transition-opacity duration-500 group-hover:bg-[#19154f]/5" />

                    {/* Season */}
                    <div className="absolute left-5 top-5">
                      <span className="inline-flex rounded-full border border-white/25 bg-black/15 px-3 py-1.5 text-[12px] font-semibold tracking-[0.2em] text-white backdrop-blur-sm">
                        {category.season.toUpperCase()}
                      </span>
                    </div>

                    {/* Accent */}
                    <div className="absolute bottom-5 left-5 h-1 w-10 bg-[#ee6c4d] transition-all duration-500 group-hover:w-16" />
                  </div>

                  {/* Information */}
                  <article
                    className={`relative flex min-h-[250px] flex-col p-6 shadow-xl ${
                      isMain
                        ? "bg-[#19154f] text-white"
                        : isGlobal
                          ? "bg-[#ee6c4d] text-white"
                          : "border border-[#19154f]/10 bg-[#f7f5f3] text-[#19154f]"
                    }`}
                  >
                    {/* Category Info */}
                    <div className="mb-4">
                      <div
                        className={`mb-2 text-[12px] font-semibold uppercase tracking-[0.18em] ${
                          isMain || isGlobal
                            ? "text-white/75"
                            : "text-[#19154f]/45"
                        }`}
                      >
                        {category.type}
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <Link href="/award/categories">
                          <h3 className="text-2xl font-semibold leading-none tracking-[-0.035em]">
                            {category.title}
                          </h3>
                        </Link>
                        <span
                          className={`mt-0.5 text-[12px] font-semibold tracking-[0.16em] ${
                            isMain || isGlobal
                              ? "text-white/75"
                              : "text-[#19154f]/35"
                          }`}
                        >
                          {category.season.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* Description */}
                    <div
                      className={`mb-5 text-[12px] leading-5 ${
                        isMain || isGlobal
                          ? "text-white/65"
                          : "text-slate-500"
                      }`}
                    > {truncateDescription(category.description)}</div>

                    {/* Prizes */}
                    <div>
                      <div
                        className={`mb-2 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] ${
                          isMain || isGlobal
                            ? "text-white/40"
                            : "text-[#19154f]/40"
                        }`}
                      >
                        <span>{t.prizes}</span>

                        <span
                          className={`h-px flex-1 ${
                            isMain || isGlobal
                              ? "bg-white/15"
                              : "bg-[#19154f]/10"
                          }`}
                        />
                      </div>

                      <div className="space-y-1">
                        {category.prizes.map((prize) => (
                          <div
                            key={prize.place}
                            className={`flex items-center justify-between border-b py-1.5 last:border-0 ${
                              isMain || isGlobal
                                ? "border-white/10"
                                : "border-[#19154f]/10"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  isMain || isGlobal
                                    ? "bg-white/30"
                                    : "bg-[#19154f]/20"
                                }`}
                              />

                              <span
                                className={`text-[10px] font-semibold tracking-[0.15em] ${
                                  isMain || isGlobal
                                    ? "text-white/75"
                                    : "text-[#19154f]/50"
                                }`}
                              >
                                {prize.place}
                              </span>
                            </div>

                            <span
                              className={`text-sm font-semibold ${
                                isMain || isGlobal
                                  ? "text-white"
                                  : "text-[#19154f]"
                              }`}
                            >
                              {prize.amount}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Apply */}
                      <Link
                        href="/award/categories"
                        onPointerDown={(event) => {
                          event.stopPropagation();
                        }}
                        className={`mt-4 flex w-full cursor-pointer items-center justify-between border-t pt-3 text-[12px] font-semibold uppercase tracking-[0.18em] transition-all duration-300 ${
                          isMain
                            ? "border-white/15 text-white hover:text-[#ee6c4d]"
                            : isGlobal
                              ? "border-white/15 text-white hover:text-[#19154f]"
                              : "border-[#19154f]/10 text-[#19154f] hover:text-[#ee6c4d]"
                        }`}
                      >
                        <span>{t.applyNow}</span>


                        <span
                          className={`text-base transition-transform duration-300 ${
                            isArabic
                              ? "scale-x-[-1] group-hover:-translate-x-1"
                              : "group-hover:translate-x-1"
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

          {/* Desktop Information Panels */}
          <div className="relative z-10 mx-auto -mt-20 hidden w-full max-w-[1400px] items-stretch justify-center gap-[10px] px-[40px] md:flex">
            {categories.map((category, index) => {
              const isMain = index === 0;
              const isGlobal =
                categories.length > 1 &&
                index === categories.length - 1;

              return (
                <article
                  key={category.id}
                  ref={(element) => {
                    if (element) {
                      desktopInfoRefs.current[index] = element;
                    }
                  }}
                  style={{
                    width: desktopCardWidth,
                  }}
                  className={`group relative flex min-h-[250px] flex-col rounded-[1.35rem] p-5 shadow-xl transition-transform duration-500 sm:p-6 ${
                    isMain
                      ? "bg-[#19154f] text-white"
                      : isGlobal
                        ? "bg-[#ee6c4d] text-white"
                        : "border border-[#19154f]/10 bg-[#f7f5f3] text-[#19154f]"
                  }`}
                >
                  {/* Category Info */}
                  <div className="mb-4">
                    <div
                      className={`mb-2 text-[12px] font-semibold uppercase tracking-[0.18em] ${
                        isMain || isGlobal
                          ? "text-white/75"
                          : "text-[#19154f]/45"
                      }`}
                    >
                      {category.type}
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <Link href="/award/categories">
                        <h3 className="text-2xl font-semibold leading-none tracking-[-0.035em]">
                          {category.title}
                        </h3>
                      </Link>

                      <span
                        className={`mt-0.5 text-[12px] font-semibold tracking-[0.16em] ${
                          isMain || isGlobal
                            ? "text-white/75"
                            : "text-[#19154f]/35"
                        }`}
                      >
                        {category.season.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <div
                    className={`mb-5 text-[12px] leading-5 ${
                      isMain || isGlobal
                        ? "text-white/65"
                        : "text-slate-500"
                    }`}
                  > {truncateDescription(category.description)}</div>


                  {/* Prizes */}
                  <div>
                    <div
                      className={`mb-2 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] ${
                        isMain || isGlobal
                          ? "text-white/40"
                          : "text-[#19154f]/40"
                      }`}
                    >
                      <span>{t.prizes}</span>

                      <span
                        className={`h-px flex-1 ${
                          isMain || isGlobal
                            ? "bg-white/15"
                            : "bg-[#19154f]/10"
                        }`}
                      />
                    </div>

                    <div className="space-y-1">
                      {category.prizes.map((prize) => (
                        <div
                          key={prize.place}
                          className={`flex items-center justify-between border-b py-1.5 last:border-0 ${
                            isMain || isGlobal
                              ? "border-white/10"
                              : "border-[#19154f]/10"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isMain || isGlobal
                                  ? "bg-white/30"
                                  : "bg-[#19154f]/20"
                              }`}
                            />

                            <span
                              className={`text-[12px] font-semibold tracking-[0.15em] ${
                                isMain || isGlobal
                                  ? "text-white/75"
                                  : "text-[#19154f]/50"
                              }`}
                            >
                              {prize.place}
                            </span>
                          </div>

                          <span
                            className={`text-sm font-semibold ${
                              isMain || isGlobal
                                ? "text-white"
                                : "text-[#19154f]"
                            }`}
                          >
                            {prize.amount}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Apply */}
                    <Link 
                      href="/award/categories"
                      onPointerDown={(event) => {
                        event.stopPropagation();
                      }}
                      className={`mt-4 flex w-full cursor-pointer items-center justify-between border-t pt-3 text-[12px] font-semibold uppercase tracking-[0.18em] transition-all duration-300 ${
                        isMain
                          ? "border-white/15 text-white hover:text-[#ee6c4d]"
                          : isGlobal
                            ? "border-white/15 text-white hover:text-[#19154f]"
                            : "border-[#19154f]/10 text-[#19154f] hover:text-[#ee6c4d]"
                      }`}
                    >
                      <span>{t.applyNow}</span>


                      <span
                        className={`text-base transition-transform duration-300 ${
                          isArabic
                            ? "scale-x-[-1] group-hover:-translate-x-1"
                            : "group-hover:translate-x-1"
                        }`}
                      >
                        →
                      </span>

                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
