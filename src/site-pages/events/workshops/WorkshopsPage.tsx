"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  Search,
  ArrowUpRight,
} from "lucide-react";

import { workshops } from "./workshopsData";
import styles from "../EventsPage.module.css";

const PAGE_SIZE = 4;

export default function WorkshopsPage() {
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

  const filteredWorkshops = workshops.filter((workshop) => {
    if (!normalizedSearch) return true;

    return (
      workshop.title.toLowerCase().includes(normalizedSearch) ||
      workshop.subtitle.toLowerCase().includes(normalizedSearch)
    );
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredWorkshops.length / PAGE_SIZE)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedWorkshops = filteredWorkshops.slice(
    (safeCurrentPage - 1) * PAGE_SIZE,
    safeCurrentPage * PAGE_SIZE
  );

  const upcomingWorkshops = paginatedWorkshops.filter(
    (workshop) => workshop.status === "upcoming"
  );

  const currentWorkshops = paginatedWorkshops.filter(
    (workshop) => workshop.status === "current"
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

            <h1>Workshops</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">Home</Link>
              <span>/</span>
              <span>Workshops</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          WORKSHOPS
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
              placeholder="Search workshops"
              aria-label="Search workshops"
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
              aria-label="Filter workshops by year"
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
                aria-label="Workshop year"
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

        {upcomingWorkshops.length > 0 && (
          <section className={styles.eventsGroup}>
            <div className={styles.sectionHeading}>
              <span>UPCOMING</span>
              <h2>WORKSHOPS</h2>
            </div>

            <div className={styles.eventsGrid}>
              {upcomingWorkshops.map((workshop) => (
                <WorkshopCard
                  key={workshop.id}
                  workshop={workshop}
                />
              ))}
            </div>
          </section>
        )}

        {/* ===================================================
            CURRENT
            =================================================== */}

        {currentWorkshops.length > 0 && (
          <section className={styles.eventsGroup}>
            <div className={styles.sectionHeading}>
              <span>CURRENT</span>
              <h2>WORKSHOPS</h2>
            </div>

            <div className={styles.eventsGrid}>
              {currentWorkshops.map((workshop) => (
                <WorkshopCard
                  key={workshop.id}
                  workshop={workshop}
                />
              ))}
            </div>
          </section>
        )}

        {/* ===================================================
            EMPTY
            =================================================== */}

        {filteredWorkshops.length === 0 && (
          <div className={styles.emptyState}>
            <div className={styles.emptyStateIcon}>
              <Search
                size={22}
                strokeWidth={1.2}
              />
            </div>

            <span>NO WORKSHOPS FOUND</span>

            <p>
              Try adjusting your search to find a workshop.
            </p>
          </div>
        )}

        {/* ===================================================
            PAGINATION
            =================================================== */}

        {filteredWorkshops.length > 0 && (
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
   WORKSHOP CARD
   ========================================================= */

function WorkshopCard({
  workshop,
}: {
  workshop: (typeof workshops)[number];
}) {
  return (
    <article className={styles.eventCard}>
      {/* IMAGE */}

      <Link
        href={`/events/workshops/${workshop.id}`}
        className={styles.eventImage}
        aria-label={`View details for ${workshop.title}`}
      >
        <Image
          src={workshop.image}
          alt={workshop.title}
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
            href={`/events/workshops/${workshop.id}`}
            className={styles.eventTitle}
          >
            <h3>{workshop.title}</h3>
          </Link>
        </div>

        {/* DATES */}

        <div className={styles.eventDates}>
          {/* START */}

          <div className={styles.dateBlock}>
            <span className={styles.dateLabel}>
              START
            </span>

            <div className={styles.dateInfo}>
              <CalendarDays
                size={18}
                strokeWidth={1.25}
              />

              <div className={styles.dateText}>
                <span className={styles.dateValue}>
                  {workshop.startDate}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.dateDivider} />

          {/* END */}

          <div className={styles.dateBlock}>
            <span className={styles.dateLabel}>
              END
            </span>

            <div className={styles.dateInfo}>
              <CalendarDays
                size={18}
                strokeWidth={1.25}
              />

              <div className={styles.dateText}>
                <span className={styles.dateValue}>
                  {workshop.endDate}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ACTIONS */}

        <div className={styles.eventFooter}>
          <Link
            href={`/events/workshops/${workshop.id}`}
            className={styles.detailsButton}
          >
            <span>VIEW DETAILS</span>

            <ArrowUpRight
              size={16}
              strokeWidth={1.3}
            />
          </Link>

          {workshop.status === "upcoming" &&
            workshop.registrationOpen && (
              <Link
                href={`/events/workshops/${workshop.id}/participate`}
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
