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

import { rounds } from "./roundsData";
import styles from "../EventsPage.module.css";

const PAGE_SIZE = 4;

export default function roundsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("2026 / 2027");
  const [isYearOpen, setIsYearOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const filterRef = useRef<HTMLDivElement>(null);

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

  const normalizedSearch = search.trim().toLowerCase();

  const filteredrounds = rounds.filter((tour) => {
    if (!normalizedSearch) return true;

    return (
      tour.title.toLowerCase().includes(normalizedSearch) ||
      tour.subtitle.toLowerCase().includes(normalizedSearch)
    );
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredrounds.length / PAGE_SIZE)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedrounds = filteredrounds.slice(
    (safeCurrentPage - 1) * PAGE_SIZE,
    safeCurrentPage * PAGE_SIZE
  );

  const upcomingrounds = paginatedrounds.filter(
    (tour) => tour.status === "upcoming"
  );

  const currentrounds = paginatedrounds.filter(
    (tour) => tour.status === "current"
  );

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
      `.${styles.eventsSection}`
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
      {/* =====================================================
          PAGE HEADER
          ===================================================== */}

      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>BEYOND THE FRAME</span>
            </div>

            <h1>rounds</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">Home</Link>
              <span>/</span>
              <span>rounds</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          rounds
          ===================================================== */}

      <section className={styles.eventsSection}>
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
              placeholder="Search rounds"
              aria-label="Search rounds"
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
              aria-label="Filter rounds by year"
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
                aria-label="Tour year"
              >
                <button
                  type="button"
                  className={`${styles.selectOption} ${
                    filter === "2026 / 2027"
                      ? styles.selectOptionActive
                      : ""
                  }`}
                  onClick={() =>
                    handleFilterChange("2026 / 2027")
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
              setCurrentPage(1);

              window.scrollTo({
                top: 0,
                behavior: "smooth",
              });
            }}
          >
            <span>SEARCH</span>

            <span className={styles.searchButtonIcon}>
              <Search
                size={16}
                strokeWidth={1.5}
              />
            </span>
          </button>
        </div>

        {/* ===================================================
            UPCOMING
            =================================================== */}

        {upcomingrounds.length > 0 && (
          <section className={styles.eventsGroup}>
            <div className={styles.sectionHeading}>
              <span>UPCOMING</span>
              <h2>rounds</h2>
            </div>

            <div className={styles.eventsGrid}>
              {upcomingrounds.map((tour) => (
                <TourCard
                  key={tour.id}
                  tour={tour}
                />
              ))}
            </div>
          </section>
        )}

        {/* ===================================================
            CURRENT
            =================================================== */}

        {currentrounds.length > 0 && (
          <section className={styles.eventsGroup}>
            <div className={styles.sectionHeading}>
              <span>CURRENT</span>
              <h2>rounds</h2>
            </div>

            <div className={styles.eventsGrid}>
              {currentrounds.map((tour) => (
                <TourCard
                  key={tour.id}
                  tour={tour}
                />
              ))}
            </div>
          </section>
        )}

        {/* ===================================================
            EMPTY
            =================================================== */}

        {filteredrounds.length === 0 && (
          <div className={styles.emptyState}>
            <div className={styles.emptyStateIcon}>
              <Search
                size={22}
                strokeWidth={1.2}
              />
            </div>

            <span>NO rounds FOUND</span>

            <p>
              Try adjusting your search to find a tour.
            </p>
          </div>
        )}

        {/* ===================================================
            PAGINATION
            =================================================== */}

        {filteredrounds.length > 0 && (
          <div className={styles.pagination}>
            <button
              type="button"
              className={styles.paginationArrow}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.max(page - 1, 1)
                )
              }
              disabled={safeCurrentPage === 1}
              aria-label="Previous page"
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
                      className={`${
                        styles.paginationPage
                      } ${
                        safeCurrentPage === page
                          ? styles.paginationPageActive
                          : ""
                      }`}
                      onClick={() => goToPage(page)}
                      aria-label={`Go to page ${page}`}
                      aria-current={
                        safeCurrentPage === page
                          ? "page"
                          : undefined
                      }
                    >
                      {String(page).padStart(2, "0")}
                    </button>
                  );
                }
              )}
            </div>

            <button
              type="button"
              className={styles.paginationArrow}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(page + 1, totalPages)
                )
              }
              disabled={
                safeCurrentPage === totalPages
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

/* =========================================================
   TOUR CARD
   ========================================================= */

function TourCard({
  tour,
}: {
  tour: (typeof rounds)[number];
}) {
  return (
    <article className={styles.eventCard}>
      {/* IMAGE */}

      <Link
        href={`/events/rounds/${tour.id}`}
        className={styles.eventImage}
        aria-label={`View details for ${tour.title}`}
      >
        <Image
          src={tour.image}
          alt={tour.title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className={styles.eventImageElement}
        />

        <div className={styles.imageOverlay} />
      </Link>

      {/* CONTENT */}

      <div className={styles.eventContent}>
        {/* TITLE */}

        <div className={styles.eventHeading}>
          <Link
            href={`/events/rounds/${tour.id}`}
            className={styles.eventTitle}
          >
            <h3>{tour.title}</h3>
          </Link>
        </div>

        {/* DATE & TIME */}

        <div className={styles.eventDates}>
          {/* DATE */}

          <div className={styles.dateBlock}>
            <span className={styles.dateLabel}>
              DATE
            </span>

            <div className={styles.dateInfo}>
              <CalendarDays
                size={18}
                strokeWidth={1.25}
              />

              <div className={styles.dateText}>
                <span className={styles.dateValue}>
                  {tour.date}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.dateDivider} />

          {/* TIME */}

          <div className={styles.dateBlock}>
            <span className={styles.dateLabel}>
              TIME
            </span>

            <div className={styles.dateInfo}>
              <Clock3
                size={18}
                strokeWidth={1.25}
              />

              <div className={styles.dateText}>
                <span className={styles.dateValue}>
                  {tour.time}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ACTIONS */}

        <div className={styles.eventFooter}>
          <Link
            href={`/events/rounds/${tour.id}`}
            className={styles.detailsButton}
          >
            <span>VIEW DETAILS</span>

            <ArrowUpRight
              size={16}
              strokeWidth={1.3}
            />
          </Link>

          {tour.status === "upcoming" &&
            tour.registrationOpen && (
              <Link
                href={`/events/rounds/${tour.id}/participate`}
                className={styles.mainButton}
              >
                <span className={styles.topKey} />

                <span className={styles.text}>
                  PARTICIPATE
                </span>

                <span className={styles.bottomKey1} />

                <span className={styles.bottomKey2} />
              </Link>
            )}
        </div>
      </div>
    </article>
  );
}