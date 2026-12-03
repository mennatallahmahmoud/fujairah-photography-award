
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Search,
} from "lucide-react";

import styles from "./NewsPage.module.css";
import InnerPageHeader from "@/components/shared/InnerPageHeader/InnerPageHeader";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import {
  getNews,
  getNewsYears,
  type NewsItem,
  type NewsPagination,
} from "@/services/site/news";

const getNewsDetailsUrl = (newsId: number) =>
  `/media/news/details/?id=${newsId}`;

export default function NewsPage() {
  const { locale } = useLanguage();

  const messages = locale === "ar" ? arMessages : enMessages;
  const t = messages.news;

  const formatPageNumber = (page: number) => {
    if (locale !== "ar") return String(page);

    return String(page).replace(/[0-9]/g, (digit) =>
      "٠١٢٣٤٥٦٧٨٩"[Number(digit)]
    );
  };

  /* =====================================================
     SEARCH / FILTER UI STATE
     ===================================================== */

  const [availableYears, setAvailableYears] = useState<string[]>([]);

  const yearOptions = [
    { value: "all", label: t.allYears },
    ...availableYears.map((year) => ({
      value: year,
      label: year,
    })),
  ];

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedDate, setAppliedDate] = useState("");

  const [isYearOpen, setIsYearOpen] = useState(false);

  /* =====================================================
   LOAD AVAILABLE NEWS YEARS
   ===================================================== */

  useEffect(() => {
    let isMounted = true;

    async function loadYears() {
      try {
        const years = await getNewsYears(locale);

        if (isMounted) {
          setAvailableYears(years);
        }
      } catch (err) {
        console.error("Failed to load news years:", err);
      }
    }

    loadYears();

    return () => {
      isMounted = false;
    };
  }, [locale]);

  

  /* =====================================================
     NEWS STATE
     ===================================================== */

  const [news, setNews] = useState<NewsItem[]>([]);
  const [pagination, setPagination] =
    useState<NewsPagination | null>(null);

  const [currentPage, setCurrentPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filterRef = useRef<HTMLDivElement>(null);

  /* =====================================================
     LOAD NEWS
     ===================================================== */

  useEffect(() => {
    let isMounted = true;

    async function loadNews() {
      try {
        setIsLoading(true);
        setError(null);

        const result = await getNews(locale, currentPage, {
          search: appliedSearch,
          date: appliedDate,
        });

        if (!isMounted) return;

        setNews(result.data);
        setPagination(result.meta);

        // Synchronize the current page with the API response.
        if (result.meta.current_page !== currentPage) {
          setCurrentPage(result.meta.current_page);
        }
      } catch (err) {
        if (!isMounted) return;

        console.error("Failed to load news:", err);

        setError("Failed to load news.");
        setNews([]);
        setPagination(null);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadNews();

    return () => {
      isMounted = false;
    };
  }, [locale, currentPage, appliedSearch, appliedDate]);

  /* =====================================================
     CLOSE YEAR FILTER
     ===================================================== */

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        filterRef.current &&
        !filterRef.current.contains(event.target as Node)
      ) {
        setIsYearOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside,
      );
    };
  }, []);

  /* =====================================================
     PAGINATION
     ===================================================== */

  const totalPages = Math.max(
    1,
    pagination?.last_page ?? 1,
  );

  const startPage = Math.min(
    currentPage,
    Math.max(1, totalPages - 3)
  );

  const visiblePages = Array.from(
    { length: Math.min(4, totalPages) },
    (_, index) => startPage + index
  );

  const goToPage = (page: number) => {
    if (
      page < 1 ||
      page > totalPages ||
      page === currentPage ||
      isLoading
    ) {
      return;
    }

    setCurrentPage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  /* =====================================================
     SEARCH / FILTER UI HANDLERS
     ===================================================== */

  const handleSearchChange = (value: string) => {
    setSearch(value);
  };

  const handleFilterChange = (value: string) => {
    setFilter(value);
    setIsYearOpen(false);
  };

  const handleSearchSubmit = () => {
    const nextSearch = search.trim();

    const nextDate =
      filter === "all"
        ? ""
        : filter === "2026 / 2027"
          ? "2026"
          : filter;

    if (
      nextSearch === appliedSearch &&
      nextDate === appliedDate &&
      currentPage === 1
    ) {
      return;
    }

    setCurrentPage(1);
    setAppliedSearch(nextSearch);
    setAppliedDate(nextDate);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <main className={styles.page}>
      {/* =====================================================
          PAGE HEADER
          ===================================================== */}

      <InnerPageHeader
        title={t.title}
        homeLabel={t.home}
        backgroundImage="/images/timeline.jpeg"
      />

      {/* =====================================================
          NEWS SECTION
          ===================================================== */}

      <section className={styles.newsSection}>
        {/* ===================================================
            FILTERS
            =================================================== */}

        <div className={styles.filters}>
          <div className={styles.filterField}>
            <Search
              className={styles.searchIcon}
              size={17}
              strokeWidth={1.4}
            />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                handleSearchChange(event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleSearchSubmit();
                }
              }}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
            />
          </div>

          <div
            className={styles.customSelect}
            ref={filterRef}
          >
            <button
              type="button"
              className={styles.selectTrigger}
              onClick={() =>
                setIsYearOpen((open) => !open)
              }
              aria-haspopup="listbox"
              aria-expanded={isYearOpen}
              aria-label={t.filterByYear}
            >
              <CalendarDays
                className={styles.calendarIcon}
                size={17}
                strokeWidth={1.4}
              />

              <span>
                {yearOptions.find((year) => year.value === filter)?.label}
              </span>

              <ChevronDown
                className={`${styles.selectArrow} ${
                  isYearOpen ? styles.selectArrowOpen : ""
                }`}
                size={16}
                strokeWidth={1.4}
              />
            </button>

            {isYearOpen && (
              <div
                className={styles.selectMenu}
                role="listbox"
                aria-label={t.newsYear}
              >
                {yearOptions.map((year) => (
                  <button
                    key={year.value}
                    type="button"
                    className={`${styles.selectOption} ${
                      filter === year.value ? styles.selectOptionActive : ""
                    }`}
                    onClick={() => handleFilterChange(year.value)}
                    role="option"
                    aria-selected={filter === year.value}
                  >
                    {year.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className={styles.searchButton}
            onClick={handleSearchSubmit}
          >
            <span>{t.searchButton}</span>

            <span className={styles.searchButtonIcon}>
              <Search size={16} strokeWidth={1.5} />
            </span>
          </button>
        </div>

        {/* ===================================================
            SECTION HEADING
            =================================================== */}

        {/* {!isLoading && !error && news.length > 0 && (
          <div className={styles.sectionHeading}>
            <span>{t.latest}</span>
            <h2>{t.sectionTitle}</h2>
          </div>
        )} */}

        {/* =====================================================
            NEWS LIST
            ===================================================== */}


      {/* =====================================================
          NEWS LIST
          ===================================================== */}


    {isLoading ? (
      <div className={styles.newsResults}>
        {/* Featured Skeleton */}
        <article className={`${styles.featuredCard} ${styles.featuredSkeleton}`}>
          <div className={styles.featuredImage}>
            <div className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsImage}`} />
          </div>

          <div className={styles.featuredContent}>
            <div className={styles.newsMeta}>
              <span className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsDate}`} />
            </div>

            <div className={styles.aboutSkeletonContent}>
              <span className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsTitle}`} />
              <span className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsTitleMedium}`} />
              <span className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsTitleShort}`} />
            </div>

            <div className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsReadMore}`} />
          </div>
        </article>

        {/* Regular News Skeletons */}
        <div className={styles.newsList}>
          {Array.from({ length: 6 }).map((_, index) => (
            <article key={index} className={styles.newsCard}>
              <div className={styles.newsImage}>
                <div className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsImage}`} />
              </div>

              <div className={styles.newsContent}>
                <div className={styles.newsMeta}>
                  <span className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsDate}`} />
                  <span className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsMetaLine}`} />
                </div>

                <div className={styles.aboutSkeletonContent}>
                  <span className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsTitle}`} />
                  <span className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsTitleMedium}`} />
                  <span className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsTitleShort}`} />
                </div>

                <div className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsReadMore}`} />
              </div>
            </article>
          ))}
        </div>
      </div>
    ) : error ? (
      <div className={styles.emptyState}>
        <span>{t.loadErrorTitle}</span>
        <p>{t.loadErrorDescription}</p>
      </div>
    ) : news.length > 0 ? (
      <div className={styles.newsResults}>
        {/* FEATURED NEWS */}
        <article className={styles.featuredCard}>
          <Link
            href={getNewsDetailsUrl(news[0].id)}
            className={styles.featuredImage}
            aria-label={`${t.readMore}: ${news[0].title}`}
          >
            <Image
              src={news[0].image}
              alt={news[0].title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 55vw"
            />

            <div className={styles.imageOverlay} />

            <span className={styles.featuredLabel}>
              {t.latest}
            </span>

            <span className={styles.featuredIndex}>
              {String(pagination?.from ?? 1).padStart(2, "0")}
            </span>
          </Link>

          <div className={styles.featuredContent}>
            <div className={styles.newsMeta}>
              <span className={styles.newsDate}>
                <CalendarDays size={14} strokeWidth={1.6} />
                {news[0].date}
              </span>

              <span className={styles.metaLine} />
            </div>

            <h2>
              <Link href={getNewsDetailsUrl(news[0].id)}>
                {news[0].title}
              </Link>
            </h2>

            <Link
              href={getNewsDetailsUrl(news[0].id)}
              className={styles.readMore}
            >
              <span className={styles.readMoreLabel}>
                {t.readMore}
              </span>

              <span className={styles.readMoreArrow}>
                <ArrowUpRight size={14} strokeWidth={1.4} />
              </span>
            </Link>
          </div>
        </article>

        {/* REGULAR NEWS */}
        {news.length > 1 && (
          <div className={styles.newsList}>
            {news.slice(1).map((newsItem, index) => (
              <article
                key={newsItem.id}
                className={styles.newsCard}
                style={{
                  animationDelay: `${index * 80}ms`,
                }}
              >
                <Link
                  href={getNewsDetailsUrl(newsItem.id)}
                  className={styles.newsImage}
                  aria-label={`${t.readMore}: ${newsItem.title}`}
                >
                  <Image
                    src={newsItem.image}
                    alt={newsItem.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1100px) 50vw, 33vw"
                  />

                  <div className={styles.imageOverlay} />

                  <div className={styles.imageTop}>
                    <span className={styles.imageIndex}>
                      {String((pagination?.from ?? 1) + index + 1).padStart(2, "0")}
                    </span>
                  </div>
                </Link>

                <div className={styles.newsContent}>
                  <div className={styles.newsMeta}>
                    <span className={styles.newsDate}>
                      <CalendarDays size={14} strokeWidth={1.6} />
                      {newsItem.date}
                    </span>

                    <span className={styles.metaLine} />
                  </div>

                  <h3>
                    <Link href={getNewsDetailsUrl(newsItem.id)}>
                      {newsItem.title}
                    </Link>
                  </h3>

                  <Link
                    href={getNewsDetailsUrl(newsItem.id)}
                    className={styles.readMore}
                  >
                    <span className={styles.readMoreLabel}>
                      {t.readMore}
                    </span>

                    <span className={styles.readMoreArrow}>
                      <ArrowUpRight size={14} strokeWidth={1.4} />
                    </span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    ) : (
      <div className={styles.emptyState}>
        <span>{t.emptyTitle}</span>
        <p>{t.emptyDescription}</p>
      </div>
    )}


        {/* =====================================================
            PAGINATION
            ===================================================== */}

        {!isLoading && !error && (
          <div className={styles.pagination}>
            <button
              type="button"
              className={styles.paginationArrow}
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage <= 1 || isLoading}
              aria-label={t.previousPage}
            >
              {locale === "ar" ? "→" : "←"}
            </button>

            <div className={styles.paginationPages}>
              {visiblePages.map((page) => (
                <button
                  key={page}
                  type="button"
                  className={`${
                    styles.paginationPage
                  } ${
                    currentPage === page
                      ? styles.paginationPageActive
                      : ""
                  }`}
                  onClick={() => goToPage(page)}
                  disabled={isLoading}
                  aria-label={`${t.goToPage} ${page}`}
                  aria-current={
                    currentPage === page ? "page" : undefined
                  }
                >
                  {formatPageNumber(page)}
                </button>
              ))}
            </div>

            <button
              type="button"
              className={styles.paginationArrow}
              onClick={() => goToPage(currentPage + 1)}
              disabled={
                currentPage >= totalPages || isLoading
              }
              aria-label={t.nextPage}
            >
              {locale === "ar" ? "←" : "→"}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
