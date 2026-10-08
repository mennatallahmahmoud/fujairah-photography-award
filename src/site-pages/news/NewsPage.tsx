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

import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  getNews,
  type NewsItem,
  type NewsPagination,
} from "@/services/news";

export default function NewsPage() {
  const { locale } = useLanguage();

  /* =====================================================
     SEARCH / FILTER UI STATE
     ===================================================== */

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("2026 / 2027");
  const [isYearOpen, setIsYearOpen] = useState(false);

  /* =====================================================
     NEWS STATE
     ===================================================== */

  const [news, setNews] = useState<NewsItem[]>([]);
  const [pagination, setPagination] =
    useState<NewsPagination | null>(null);

  const [currentPage, setCurrentPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filterRef =
    useRef<HTMLDivElement>(null);

  /* =====================================================
     LOAD NEWS
     ===================================================== */

  useEffect(() => {
    let isMounted = true;

    async function loadNews() {
      try {
        setIsLoading(true);
        setError(null);

        const result = await getNews(
          locale,
          currentPage,
        );

        if (!isMounted) return;

        setNews(result.data);
        setPagination(result.meta);
      } catch (err) {
        if (!isMounted) return;

        console.error(
          "Failed to load news:",
          err,
        );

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
  }, [locale, currentPage]);

  /* =====================================================
     CLOSE YEAR FILTER
     ===================================================== */

  useEffect(() => {
    const handleClickOutside = (
      event: MouseEvent,
    ) => {
      if (
        filterRef.current &&
        !filterRef.current.contains(
          event.target as Node,
        )
      ) {
        setIsYearOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside,
    );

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

  const totalPages =
    pagination?.last_page ?? 1;

  const goToPage = (page: number) => {
    if (
      page < 1 ||
      page > totalPages ||
      page === currentPage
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
     
     NOTE:
     These currently only control the UI state.
     They do NOT filter the API results.
     ===================================================== */

  const handleSearchChange = (
    value: string,
  ) => {
    setSearch(value);
  };

  const handleFilterChange = (
    value: string,
  ) => {
    setFilter(value);
    setIsYearOpen(false);
  };

  return (
    <main className={styles.page}>
      {/* =====================================================
          PAGE HEADER
          ===================================================== */}

      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            <div className={styles.eyebrow}>
              <span
                className={styles.eyebrowLine}
              />

              <span>
                STORIES BEYOND THE FRAME
              </span>
            </div>

            <h1>News</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">Home</Link>

              <span>/</span>

              <span>News</span>
            </div>
          </div>
        </div>
      </section>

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
                handleSearchChange(
                  event.target.value,
                )
              }
              placeholder="Search news"
              aria-label="Search news"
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
                setIsYearOpen(
                  (open) => !open,
                )
              }
              aria-haspopup="listbox"
              aria-expanded={isYearOpen}
              aria-label="Filter news by year"
            >
              <CalendarDays
                className={styles.calendarIcon}
                size={17}
                strokeWidth={1.4}
              />

              <span>{filter}</span>

              <ChevronDown
                className={`${styles.selectArrow} ${
                  isYearOpen
                    ? styles.selectArrowOpen
                    : ""
                }`}
                size={16}
                strokeWidth={1.4}
              />
            </button>

            {isYearOpen && (
              <div
                className={styles.selectMenu}
                role="listbox"
                aria-label="News year"
              >
                <button
                  type="button"
                  className={`${styles.selectOption} ${
                    filter === "2026 / 2027"
                      ? styles.selectOptionActive
                      : ""
                  }`}
                  onClick={() =>
                    handleFilterChange(
                      "2026 / 2027",
                    )
                  }
                  role="option"
                  aria-selected={
                    filter === "2026 / 2027"
                  }
                >
                  2026 / 2027
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className={styles.searchButton}
            onClick={() => {
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              });
            }}
          >
            <span>SEARCH</span>

            <span
              className={styles.searchButtonIcon}
            >
              <Search
                size={16}
                strokeWidth={1.5}
              />
            </span>
          </button>
        </div>

        {/* ===================================================
            SECTION HEADING
            =================================================== */}

        {!isLoading &&
          !error &&
          news.length > 0 && (
            <div className={styles.sectionHeading}>
              <span>LATEST</span>

              <h2>NEWS</h2>
            </div>
          )}

        {/* ===================================================
            NEWS LIST
            =================================================== */}

        {isLoading ? (
          <div className={styles.newsList}>
            {Array.from({ length: 6 }).map((_, index) => (
              <article
                key={index}
                className={styles.newsCard}
              >
                {/* IMAGE SKELETON */}
                <div className={styles.newsImage}>
                  <div
                    className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsImage}`}
                  />
                </div>

                {/* CONTENT SKELETON */}
                <div className={styles.newsContent}>
                  {/* TOP META */}
                  <div className={styles.newsMeta}>
                    <span
                      className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsDate}`}
                    />

                    <span
                      className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsMetaLine}`}
                    />
                  </div>

                  {/* TITLE */}
                  <div className={styles.aboutSkeletonContent}>
                    <span
                      className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsTitle}`}
                    />

                    <span
                      className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsTitleMedium}`}
                    />

                    <span
                      className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsTitleShort}`}
                    />
                  </div>

                  {/* READ MORE */}
                  <div
                    className={`${styles.aboutSkeleton} ${styles.aboutSkeletonNewsReadMore}`}
                  />
                </div>
              </article>
            ))}
          </div>
        ) : error ? (
          <div className={styles.emptyState}>
            <span>
              UNABLE TO LOAD NEWS
            </span>

            <p>{error}</p>
          </div>
        ) : news.length > 0 ? (
          <div className={styles.newsList}>
            {news.map(
              (newsItem, index) => (
                <article
                  key={newsItem.id}
                  className={styles.newsCard}
                  style={{
                    animationDelay: `${
                      index * 80
                    }ms`,
                  }}
                >
                  <Link
                    href={`/media/news/${newsItem.id}`}
                    className={
                      styles.newsImage
                    }
                    aria-label={`Read ${newsItem.title}`}
                  >
                    <Image
                      src={newsItem.image}
                      alt={newsItem.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1100px) 50vw, 33vw"
                    />

                    <div
                      className={
                        styles.imageOverlay
                      }
                    />

                    <div
                      className={
                        styles.imageTop
                      }
                    >
                      <span
                        className={
                          styles.imageIndex
                        }
                      >
                        {String(
                          (pagination?.from ??
                            1) + index,
                        ).padStart(2, "0")}
                      </span>
                    </div>
                  </Link>

                  <div
                    className={
                      styles.newsContent
                    }
                  >
                    <div
                      className={
                        styles.newsMeta
                      }
                    >
                      <span
                        className={
                          styles.newsDate
                        }
                      >
                        <CalendarDays
                          size={14}
                          strokeWidth={1.6}
                        />

                        {newsItem.date}
                      </span>

                      <span
                        className={
                          styles.metaLine
                        }
                      />
                    </div>

                    <h3>
                      <Link
                        href={`/media/news/${newsItem.id}`}
                      >
                        {newsItem.title}
                      </Link>
                    </h3>

                    <Link
                      href={`/media/news/${newsItem.id}`}
                      className={
                        styles.readMore
                      }
                    >
                      <span
                        className={
                          styles.readMoreLabel
                        }
                      >
                        READ MORE
                      </span>

                      <span
                        className={
                          styles.readMoreArrow
                        }
                      >
                        <ArrowUpRight
                          size={14}
                          strokeWidth={1.4}
                        />
                      </span>
                    </Link>
                  </div>
                </article>
              ),
            )}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <span>NO NEWS FOUND</span>

            <p>
              There are no news articles
              available at the moment.
            </p>
          </div>
        )}

        {/* ===================================================
            PAGINATION
            =================================================== */}

        {!isLoading &&
          !error && (
            <div
              className={styles.pagination}
            >
              <button
                type="button"
                className={
                  styles.paginationArrow
                }
                onClick={() =>
                  goToPage(
                    currentPage - 1,
                  )
                }
                disabled={
                  currentPage === 1
                }
                aria-label="Previous page"
              >
                ←
              </button>

              <div
                className={
                  styles.paginationPages
                }
              >
                {Array.from(
                  {
                    length: totalPages,
                  },
                  (_, index) => {
                    const page =
                      index + 1;

                    return (
                      <button
                        key={page}
                        type="button"
                        className={`${
                          styles.paginationPage
                        } ${
                          currentPage ===
                          page
                            ? styles.paginationPageActive
                            : ""
                        }`}
                        onClick={() =>
                          goToPage(page)
                        }
                        aria-label={`Go to page ${page}`}
                        aria-current={
                          currentPage ===
                          page
                            ? "page"
                            : undefined
                        }
                      >
                        {String(
                          page,
                        ).padStart(2, "0")}
                      </button>
                    );
                  },
                )}
              </div>

              <button
                type="button"
                className={
                  styles.paginationArrow
                }
                onClick={() =>
                  goToPage(
                    currentPage + 1,
                  )
                }
                disabled={
                  currentPage ===
                  totalPages
                }
                aria-label="Next page"
              >
                →
              </button>
            </div>
          )}
      </section>
    </main>
  );
}
