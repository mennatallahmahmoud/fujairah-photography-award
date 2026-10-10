
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  Search,
  ArrowUpRight,
  Clock3,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { getEvents, type EventItem } from "@/services/events";
import { BASE_URL } from "@/services/api";
import styles from "../EventsPage.module.css";

const PAGE_SIZE = 4;

function getImageUrl(image: string): string {
  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  return `${BASE_URL.replace(/\/+$/, "")}/${image.replace(/^\/+/, "")}`;
}

export default function RoundsPage() {
  const locale = useLocale();
  const t = useTranslations("events.rounds");

  const [rounds, setRounds] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("2026 / 2027");
  const [isYearOpen, setIsYearOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadRounds() {
      try {
        setIsLoading(true);
        setApiError(false);

        const data = await getEvents(
          locale === "ar" ? "ar" : "en",
          "round",
        );

        if (isMounted) {
          setRounds(data);
        }
      } catch (error) {
        console.error("Failed to fetch rounds:", error);

        if (isMounted) {
          setRounds([]);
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
  }, [locale]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (
        filterRef.current &&
        !filterRef.current.contains(event.target as Node)
      ) {
        setIsYearOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsYearOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const normalizedSearch = search.trim().toLocaleLowerCase(
    locale === "ar" ? "ar" : "en",
  );

  const filteredRounds = rounds.filter((round) => {
    const matchesSearch = (round.title ?? "")
      .toLocaleLowerCase(locale === "ar" ? "ar" : "en")
      .includes(normalizedSearch);

    const roundYear = round.dateFrom
      ? new Date(round.dateFrom).getFullYear()
      : null;

    const matchesYear =
      filter === "2026 / 2027"
        ? roundYear === null ||
          roundYear === 2026 ||
          roundYear === 2027
        : roundYear === Number(filter);

    return matchesSearch && matchesYear;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRounds.length / PAGE_SIZE),
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedRounds = filteredRounds.slice(
    (safeCurrentPage - 1) * PAGE_SIZE,
    safeCurrentPage * PAGE_SIZE,
  );

  // Upcoming rounds remain empty until the API provides
  // a reliable way to classify rounds by status.
  const upcomingRounds: EventItem[] = [];
  const currentRounds = paginatedRounds;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleFilterChange = (value: string) => {
    setFilter(value);
    setCurrentPage(1);
    setIsYearOpen(false);
  };

  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages) return;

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
        {/* FILTERS */}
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
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchPlaceholder")}
            />
          </div>

          <div className={styles.customSelect} ref={filterRef}>
            <button
              type="button"
              className={styles.selectTrigger}
              onClick={() => setIsYearOpen((open) => !open)}
              aria-haspopup="listbox"
              aria-expanded={isYearOpen}
              aria-label={t("filterByYear")}
            >
              <CalendarDays
                className={styles.calendarIcon}
                size={17}
                strokeWidth={1.4}
              />

              <span>{filter}</span>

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
                aria-label={t("filterByYear")}
              >
                <button
                  type="button"
                  className={`${styles.selectOption} ${
                    filter === "2026 / 2027"
                      ? styles.selectOptionActive
                      : ""
                  }`}
                  onClick={() => handleFilterChange("2026 / 2027")}
                  role="option"
                  aria-selected={filter === "2026 / 2027"}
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
              setCurrentPage(1);

              window.scrollTo({
                top: 0,
                behavior: "smooth",
              });
            }}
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
              {locale === "ar"
                ? t("sectionTitle")
                : t("upcoming")}
            </span>

            <h2>
              {locale === "ar"
                ? t("upcoming")
                : t("sectionTitle")}
            </h2>
          </div>

          {isLoading ? (
            <RoundSkeleton />
          ) : upcomingRounds.length > 0 ? (
            <div className={styles.eventsGrid}>
              {upcomingRounds.map((round) => (
                <RoundCard
                  key={round.id}
                  round={round}
                  locale={locale}
                />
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
              {locale === "ar"
                ? t("sectionTitle")
                : t("current")}
            </span>

            <h2>
              {locale === "ar"
                ? t("current")
                : t("sectionTitle")}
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
              <p className={styles.stateTitle}>
                {t("errorTitle")}
              </p>
              <p>{t("errorDescription")}</p>
            </div>
          ) : currentRounds.length > 0 ? (
            <div className={styles.eventsGrid}>
              {currentRounds.map((round) => (
                <RoundCard
                  key={round.id}
                  round={round}
                  locale={locale}
                />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.emptyStateIcon}>
                <Search size={22} strokeWidth={1.2} />
              </div>

              <span>
                {rounds.length === 0
                  ? t("emptyEyebrow")
                  : t("noResultsTitle")}
              </span>

              <p>
                {rounds.length === 0
                  ? t("emptyTitle")
                  : t("noResultsDescription")}
              </p>

              {rounds.length === 0 && (
                <p>{t("emptyDescription")}</p>
              )}
            </div>
          )}
        </section>

        {/* PAGINATION */}
        {!isLoading &&
          !apiError &&
          filteredRounds.length > 0 && (
            <div className={styles.pagination}>
              <button
                type="button"
                className={styles.paginationArrow}
                onClick={() => goToPage(safeCurrentPage - 1)}
                disabled={safeCurrentPage === 1}
                aria-label={t("previousPage")}
              >
                ←
              </button>

              <div className={styles.paginationPages}>
                {Array.from(
                  { length: totalPages },
                  (_, index) => {
                    const page = index + 1;

                    return (
                      <button
                        key={page}
                        type="button"
                        className={`${styles.paginationPage} ${
                          safeCurrentPage === page
                            ? styles.paginationPageActive
                            : ""
                        }`}
                        onClick={() => goToPage(page)}
                        aria-label={t("goToPage", { page })}
                        aria-current={
                          safeCurrentPage === page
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
                onClick={() => goToPage(safeCurrentPage + 1)}
                disabled={safeCurrentPage === totalPages}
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
  locale,
}: {
  round: EventItem;
  locale: string;
}) {
  const t = useTranslations("events.rounds");

  const image = round.images?.[0] ?? null;
  const title = round.title?.trim() || t("missingValue");

  return (
    <article className={styles.eventCard}>
      <Link
        href="/events/rounds/1/"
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
          <Link
            href="/events/rounds/1/"
            className={styles.eventTitle}
          >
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
          <Link
            href="/events/rounds/1/"
            className={styles.detailsButton}
          >
            <span>{t("viewDetails")}</span>
            <ArrowUpRight size={16} strokeWidth={1.3} />
          </Link>
        </div>
      </div>
    </article>
  );
}
