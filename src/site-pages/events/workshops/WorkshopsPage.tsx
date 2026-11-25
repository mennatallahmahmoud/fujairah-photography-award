"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarDays, Search, ArrowUpRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import {
  getEvents,
  type EventItem,
  type EventsPagination,
} from "@/services/site/events";
import { BASE_URL } from "@/services/api";
import styles from "../EventsPage.module.css";

function getImageUrl(image: string): string {
  if (/^https?:\/\//i.test(image)) return image;

  return `${BASE_URL.replace(/\/+$/, "")}/${image.replace(/^\/+/, "")}`;
}

function getDateOnly(value: string | null): string | null {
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

function canSubscribe(dateFrom: string | null): boolean {
  const eventDate = getDateOnly(dateFrom);

  if (!eventDate) return false;

  const today = new Date();
  const todayDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return eventDate > todayDate;
}

const initialPagination: EventsPagination = {
  current_page: 1,
  from: null,
  last_page: 1,
  per_page: 0,
  to: null,
  total: 0,
};

export default function WorkshopsPage() {
  const locale = useLocale();
  const t = useTranslations("events.workshops");

  const formatPageNumber = (page: number) => {
    if (locale !== "ar") return String(page);

    return String(page).replace(/[0-9]/g, (digit) =>
      "٠١٢٣٤٥٦٧٨٩"[Number(digit)]
    );
  };

  const [workshops, setWorkshops] = useState<EventItem[]>([]);
  const [pagination, setPagination] =
    useState<EventsPagination>(initialPagination);

  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState(false);

  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const sortedWorkshops = [...workshops].sort((a, b) => {
    const dateA = getDateOnly(a.dateFrom);
    const dateB = getDateOnly(b.dateFrom);

    if (!dateA && !dateB) return 0;
    if (!dateA) return 1;
    if (!dateB) return -1;

    return dateB.localeCompare(dateA);
  });

  useEffect(() => {
    let isMounted = true;

    async function loadWorkshops() {
      try {
        setIsLoading(true);
        setApiError(false);

        const result = await getEvents(
          locale === "ar" ? "ar" : "en",
          "workshop",
          currentPage,
          submittedSearch,
        );

        if (isMounted) {
          setWorkshops(result.data);
          setPagination(result.meta);
        }
      } catch (error) {
        console.error("Failed to fetch workshops:", error);

        if (isMounted) {
          setWorkshops([]);
          setPagination(initialPagination);
          setApiError(true);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadWorkshops();

    return () => {
      isMounted = false;
    };
  }, [locale, currentPage, submittedSearch]);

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

    const section = document.querySelector(`.${styles.eventsSection}`);

    if (section) {
      const top =
        window.scrollY + section.getBoundingClientRect().top - 40;

      window.scrollTo({
        top,
        behavior: "smooth",
      });
    }
  };

  const totalPages = Math.max(1, pagination.last_page);

  const startPage = Math.min(
    currentPage,
    Math.max(1, totalPages - 3)
  );

  const visiblePages = Array.from(
    { length: Math.min(4, totalPages) },
    (_, index) => startPage + index
  );

  return (
    <main className={styles.page}>
      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            {/* <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{t("eyebrow")}</span>
            </div> */}

            <h1>{t("title")}</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">{t("home")}</Link>
              <span>/</span>
              <span>{t("title")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* <section className={styles.eventsSection}>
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
                if (event.key === "Enter") handleSearch();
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

        {isLoading ? (
          <WorkshopSkeleton />
        ) : apiError ? (
          <div className={styles.emptyState} role="alert">
            <div className={styles.emptyStateIcon}>
              <Search size={22} strokeWidth={1.2} />
            </div>
            <span>{t("errorEyebrow")}</span>
            <p className={styles.stateTitle}>{t("errorTitle")}</p>
            <p>{t("errorDescription")}</p>
          </div>
        ) : sortedWorkshops.length > 0 ? (
          <div className={styles.eventsGrid}>
            {sortedWorkshops.map((workshop) => (
              <WorkshopCard
                key={workshop.id}
                workshop={workshop}
                showSubscribe={canSubscribe(workshop.dateFrom)}
              />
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
            {!submittedSearch && <p>{t("emptyDescription")}</p>}
          </div>
        )}

        {!isLoading && !apiError && pagination.total > 0 && (
          <div
            className={styles.pagination}
            dir={locale === "ar" ? "rtl" : "ltr"}
          >
            <button
              type="button"
              className={styles.paginationArrow}
              onClick={() => goToPage(pagination.current_page - 1)}
              disabled={pagination.current_page <= 1}
              aria-label={t("previousPage")}
            >
              {locale === "ar" ? "→" : "←"}
            </button>

            <div className={styles.paginationPages}>
              {visiblePages.map((page) => (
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
                    pagination.current_page === page ? "page" : undefined
                  }
                >
                  {formatPageNumber(page)}
                </button>
              ))}
            </div>

            <button
              type="button"
              className={styles.paginationArrow}
              onClick={() => goToPage(pagination.current_page + 1)}
              disabled={pagination.current_page >= pagination.last_page}
              aria-label={t("nextPage")}
            >
              {locale === "ar" ? "←" : "→"}
            </button>
          </div>
        )}
      </section> */}


      <section className={styles.eventsSection}>
        <div
          className={styles.comingSoonSection}
          dir={locale === "ar" ? "rtl" : "ltr"}
        >
          <div className={styles.comingSoonContent}>

            <div className={styles.comingSoonIcon}>
              <CalendarDays size={30} strokeWidth={1.2} />
            </div>

            <h2>{t("comingSoon.title")}</h2>

            <p>{t("comingSoon.description")}</p>

            <span className={styles.comingSoonLine} />
          </div>
        </div>
      </section>

    </main>
  );
}

/* SKELETON */
function WorkshopSkeleton() {
  return (
    <div className={styles.eventsGrid} aria-hidden="true">
      {Array.from({ length: 2 }, (_, index) => (
        <article className={styles.skeletonCard} key={index}>
          <div className={`${styles.skeleton} ${styles.skeletonImage}`} />

          <div className={styles.skeletonContent}>
            <div className={`${styles.skeleton} ${styles.skeletonTitle}`} />

            <div className={styles.skeletonDates}>
              {[0, 1].map((item) => (
                <div key={item}>
                  <div
                    className={`${styles.skeleton} ${styles.skeletonLabel}`}
                  />
                  <div
                    className={`${styles.skeleton} ${styles.skeletonDate}`}
                  />
                </div>
              ))}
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

/* WORKSHOP CARD */
function WorkshopCard({
  workshop,
  showSubscribe,
}: {
  workshop: EventItem;
  showSubscribe: boolean;
}) {
  const t = useTranslations("events.workshops");

  const image = workshop.images?.[0] ?? null;
  const title = workshop.title?.trim() || t("missingValue");

  const detailsUrl = `/events/workshops/details/?id=${workshop.id}`;
  const participateUrl = `/events/workshops/participate/?id=${workshop.id}`;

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

        <div className={styles.eventDates}>
          <div className={styles.dateBlock}>
            <span className={styles.dateLabel}>{t("startDate")}</span>
            <div className={styles.dateInfo}>
              <CalendarDays size={18} strokeWidth={1.25} />
              <div className={styles.dateText}>
                <span className={styles.dateValue}>
                  {workshop.dateFrom ?? t("missingValue")}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.dateDivider} />

          <div className={styles.dateBlock}>
            <span className={styles.dateLabel}>{t("endDate")}</span>
            <div className={styles.dateInfo}>
              <CalendarDays size={18} strokeWidth={1.25} />
              <div className={styles.dateText}>
                <span className={styles.dateValue}>
                  {workshop.dateTo ?? t("missingValue")}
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

          {showSubscribe && (
            <div className={styles.participateWrapper}>
              {workshop.closed ? (
                <button
                  type="button"
                  className={`${styles.mainButton} ${styles.mainButtonDisabled}`}
                  disabled
                >
                  <span className={styles.text}>{t("participate")}</span>
                  <span className={styles.topKey} />
                  <span className={styles.bottomKey1} />
                  <span className={styles.bottomKey2} />
                </button>
              ) : (
                <Link href={participateUrl} className={styles.mainButton}>
                  <span className={styles.text}>{t("participate")}</span>
                  <span className={styles.topKey} />
                  <span className={styles.bottomKey1} />
                  <span className={styles.bottomKey2} />
                </Link>
              )}

              {workshop.closed && (
                <span className={styles.closedMessage}>
                  {t("registrationClosed")}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
