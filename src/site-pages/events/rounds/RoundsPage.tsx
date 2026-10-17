"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Search,
  ArrowUpRight,
  Clock3,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import {
  getEvents,
  type EventItem,
  type EventsPagination,
} from "@/services/site/events";
import { BASE_URL } from "@/services/api";
import styles from "../EventsPage.module.css";

function getImageUrl(image: string): string {
  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  return `${BASE_URL.replace(/\/+$/, "")}/${image.replace(/^\/+/, "")}`;
}

const initialPagination: EventsPagination = {
  current_page: 1,
  from: null,
  last_page: 1,
  per_page: 0,
  to: null,
  total: 0,
};

export default function RoundsPage() {
  const locale = useLocale();
  const t = useTranslations("events.rounds");

  const [rounds, setRounds] = useState<EventItem[]>([]);
  const [pagination, setPagination] =
    useState<EventsPagination>(initialPagination);

  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState(false);

  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let isMounted = true;

    async function loadRounds() {
      try {
        setIsLoading(true);
        setApiError(false);

        const result = await getEvents(
          locale === "ar" ? "ar" : "en",
          "round",
          currentPage,
          submittedSearch,
        );

        if (isMounted) {
          setRounds(result.data);
          setPagination(result.meta);
        }
      } catch (error) {
        console.error("Failed to fetch rounds:", error);

        if (isMounted) {
          setRounds([]);
          setPagination(initialPagination);
          setApiError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadRounds();

    return () => {
      isMounted = false;
    };
  }, [locale, currentPage, submittedSearch]);

  // Upcoming classification is not provided by the current API.
  const upcomingRounds: EventItem[] = [];
  const currentRounds = rounds;

  const handleSearch = () => {
    setCurrentPage(1);
    setSubmittedSearch(search.trim());

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const goToPage = (page: number) => {
    if (page < 1 || page > pagination.last_page) return;

    setCurrentPage(page);

    const section = document.querySelector(
      `.${styles.eventsSection}`,
    );

    if (section) {
      const top =
        window.scrollY +
        section.getBoundingClientRect().top -
        40;

      window.scrollTo({
        top,
        behavior: "smooth",
      });
    }
  };

  return (
    <main className={styles.page}>
      {/* PAGE HEADER */}
      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{t("eyebrow")}</span>
            </div>

            <h1>{t("title")}</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">{t("home")}</Link>
              <span>/</span>
              <span>{t("title")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ROUNDS */}
      <section className={styles.eventsSection}>
        {/* SEARCH */}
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
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  handleSearch();
                }
              }}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchPlaceholder")}
            />
          </div>

          <button
            type="button"
            className={styles.searchButton}
            onClick={handleSearch}
          >
            <span>{t("search")}</span>

            <span className={styles.searchButtonIcon}>
              <Search size={16} strokeWidth={1.5} />
            </span>
          </button>
        </div>

        {/* UPCOMING */}
        <section className={styles.eventsGroup}>
          <div
            className={styles.sectionHeading}
            dir={locale === "ar" ? "rtl" : "ltr"}
          >
            <span>
              {locale === "ar" ? t("sectionTitle") : t("upcoming")}
            </span>

            <h2>
              {locale === "ar" ? t("upcoming") : t("sectionTitle")}
            </h2>
          </div>

          {isLoading ? (
            <RoundSkeleton />
          ) : upcomingRounds.length > 0 ? (
            <div className={styles.eventsGrid}>
              {upcomingRounds.map((round) => (
                <RoundCard key={round.id} round={round} />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.emptyStateIcon}>
                <Search size={22} strokeWidth={1.2} />
              </div>

              <span>{t("noUpcomingTitle")}</span>
              <p>{t("noUpcomingDescription")}</p>
            </div>
          )}
        </section>

        {/* CURRENT */}
        <section className={styles.eventsGroup}>
          <div
            className={styles.sectionHeading}
            dir={locale === "ar" ? "rtl" : "ltr"}
          >
            <span>
              {locale === "ar" ? t("sectionTitle") : t("current")}
            </span>

            <h2>
              {locale === "ar" ? t("current") : t("sectionTitle")}
            </h2>
          </div>

          {isLoading ? (
            <RoundSkeleton />
          ) : apiError ? (
            <div className={styles.emptyState} role="alert">
              <div className={styles.emptyStateIcon}>
                <Search size={22} strokeWidth={1.2} />
              </div>

              <span>{t("errorEyebrow")}</span>
              <p className={styles.stateTitle}>{t("errorTitle")}</p>
              <p>{t("errorDescription")}</p>
            </div>
          ) : currentRounds.length > 0 ? (
            <div className={styles.eventsGrid}>
              {currentRounds.map((round) => (
                <RoundCard key={round.id} round={round} />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.emptyStateIcon}>
                <Search size={22} strokeWidth={1.2} />
              </div>

              <span>
                {submittedSearch
                  ? t("noResultsTitle")
                  : t("emptyEyebrow")}
              </span>

              <p>
                {submittedSearch
                  ? t("noResultsDescription")
                  : t("emptyTitle")}
              </p>

              {!submittedSearch && (
                <p>{t("emptyDescription")}</p>
              )}
            </div>
          )}
        </section>

        {/* API PAGINATION */}
        {!isLoading &&
          !apiError &&
          pagination.total > 0 && (
            <div className={styles.pagination}>
              <button
                type="button"
                className={styles.paginationArrow}
                onClick={() => goToPage(pagination.current_page - 1)}
                disabled={pagination.current_page <= 1}
                aria-label={t("previousPage")}
              >
                ←
              </button>

              <div className={styles.paginationPages}>
                {Array.from(
                  { length: pagination.last_page },
                  (_, index) => {
                    const page = index + 1;

                    return (
                      <button
                        key={page}
                        type="button"
                        className={`${styles.paginationPage} ${
                          pagination.current_page === page
                            ? styles.paginationPageActive
                            : ""
                        }`}
                        onClick={() => goToPage(page)}
                        aria-label={t("goToPage", { page })}
                        aria-current={
                          pagination.current_page === page
                            ? "page"
                            : undefined
                        }
                      >
                        {String(page).padStart(2, "0")}
                      </button>
                    );
                  },
                )}
              </div>

              <button
                type="button"
                className={styles.paginationArrow}
                onClick={() => goToPage(pagination.current_page + 1)}
                disabled={
                  pagination.current_page >= pagination.last_page
                }
                aria-label={t("nextPage")}
              >
                →
              </button>
            </div>
          )}
      </section>
    </main>
  );
}

/* SKELETON */
function RoundSkeleton() {
  return (
    <div className={styles.eventsGrid} aria-hidden="true">
      {Array.from({ length: 2 }, (_, index) => (
        <article className={styles.skeletonCard} key={index}>
          <div
            className={`${styles.skeleton} ${styles.skeletonImage}`}
          />

          <div className={styles.skeletonContent}>
            <div
              className={`${styles.skeleton} ${styles.skeletonTitle}`}
            />

            <div className={styles.skeletonDates}>
              <div>
                <div
                  className={`${styles.skeleton} ${styles.skeletonLabel}`}
                />
                <div
                  className={`${styles.skeleton} ${styles.skeletonDate}`}
                />
              </div>

              <div>
                <div
                  className={`${styles.skeleton} ${styles.skeletonLabel}`}
                />
                <div
                  className={`${styles.skeleton} ${styles.skeletonDate}`}
                />
              </div>
            </div>

            <div
              className={`${styles.skeleton} ${styles.skeletonButton}`}
            />
          </div>
        </article>
      ))}
    </div>
  );
}

/* ROUND CARD */
function RoundCard({
  round,
}: {
  round: EventItem;
}) {
  const t = useTranslations("events.rounds");

  const image = round.images?.[0] ?? null;
  const title = round.title?.trim() || t("missingValue");

  const detailsUrl = `/events/rounds/details/?id=${round.id}`;

  return (
    <article className={styles.eventCard}>
      <Link
        href={detailsUrl}
        className={styles.eventImage}
        aria-label={`${t("viewDetails")}: ${title}`}
      >
        {image ? (
          <Image
            src={getImageUrl(image)}
            alt={title}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 50vw"
            className={styles.eventImageElement}
          />
        ) : (
          <span className={styles.imageMissing}>
            {t("imageMissing")}
          </span>
        )}

        <div className={styles.imageOverlay} />
      </Link>

      <div className={styles.eventContent}>
        <div className={styles.eventHeading}>
          <Link href={detailsUrl} className={styles.eventTitle}>
            <h3>{title}</h3>
          </Link>
        </div>

        {/* DATE & TIME */}
        <div className={styles.eventDates}>
          <div className={styles.dateBlock}>
            <span className={styles.dateLabel}>
              {t("date")}
            </span>

            <div className={styles.dateInfo}>
              <CalendarDays size={18} strokeWidth={1.25} />

              <div className={styles.dateText}>
                <span className={styles.dateValue}>
                  {round.dateFrom ?? t("missingValue")}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.dateDivider} />

          <div className={styles.dateBlock}>
            <span className={styles.dateLabel}>
              {t("time")}
            </span>

            <div className={styles.dateInfo}>
              <Clock3 size={18} strokeWidth={1.25} />

              <div className={styles.dateText}>
                <span className={styles.dateValue}>
                  {round.eventTime ?? t("missingValue")}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.eventFooter}>
          <Link href={detailsUrl} className={styles.detailsButton}>
            <span>{t("viewDetails")}</span>
            <ArrowUpRight size={16} strokeWidth={1.3} />
          </Link>
        </div>
      </div>
    </article>
  );
}
