"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import { getSponsors, type Sponsor } from "@/services/site/sponsors";

import styles from "./SponsorsPage.module.css";

const SKELETON_COUNT = 3;

export default function SponsorsPage() {
  const { locale } = useLanguage();
  const t =
    locale === "ar"
      ? arMessages.sponsors
      : enMessages.sponsors;

  const formatPageNumber = (page: number) => {
    if (locale !== "ar") return String(page);

    return String(page).replace(/[0-9]/g, (digit) =>
      "٠١٢٣٤٥٦٧٨٩"[Number(digit)]
    );
  };

  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalSponsors, setTotalSponsors] = useState(0);
  const [perPage, setPerPage] = useState(3);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadSponsors() {
      setIsLoading(true);
      setError(false);

      try {
        const result = await getSponsors(locale, currentPage);

        if (!active) return;

        setSponsors(result.data);
        setCurrentPage(result.meta.current_page);
        setTotalPages(Math.max(1, result.meta.last_page));
        setTotalSponsors(result.meta.total);
        setPerPage(result.meta.per_page);
      } catch {
        if (!active) return;

        setSponsors([]);
        setTotalPages(1);
        setTotalSponsors(0);
        setError(true);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadSponsors();

    return () => {
      active = false;
    };
  }, [locale, currentPage, retryKey]);

  const goToPage = useCallback(
    (page: number) => {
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
    },
    [currentPage, totalPages]
  );

  const retryLoading = () => {
    setRetryKey((key) => key + 1);
  };

  const validSponsors = sponsors;

  return (
    <main className={styles.page} dir={locale === "ar" ? "rtl" : "ltr"}>
      {/* PAGE HEADER */}
      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{t.eyebrow}</span>
            </div>

            <h1>{t.title}</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">{t.home}</Link>
              <span>/</span>
              <span>{t.title}</span>
            </div>
          </div>
        </div>
      </section>

      {/* SPONSORS SECTION */}
      <section className={styles.sponsorsSection}>
        {isLoading || validSponsors.length > 0 ? (
          <div className={styles.sectionHeading}>
            <span>{t.sectionEyebrow}</span>
            <h2>{t.sectionTitle}</h2>
          </div>
        ) : null}

        {/* LOADING SKELETON */}
        {isLoading && (
          <div className={styles.sponsorsGrid} aria-label={t.loading}>
            {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
              <article
                key={index}
                className={`${styles.sponsorCard} ${styles.skeletonCard}`}
              >
                <div className={styles.skeletonLogo}>
                  <span />
                </div>

                <div className={styles.skeletonFooter}>
                  <div className={styles.skeletonInfo}>
                    <span className={styles.skeletonLabel} />
                    <span className={styles.skeletonName} />
                  </div>

                  <span className={styles.skeletonArrow} />
                </div>
              </article>
            ))}
          </div>
        )}

        {/* ERROR STATE */}
        {!isLoading && error && (
          <div className={styles.emptyState} role="alert">
            <span>{t.errorTitle}</span>
            <p>{t.errorDescription}</p>

            <button
              type="button"
              className={styles.retryButton}
              onClick={retryLoading}
            >
              {t.retry}
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!isLoading && !error && validSponsors.length === 0 && (
          <div className={styles.emptyState}>
            <span>{t.emptyTitle}</span>
            <p>{t.emptyDescription}</p>
          </div>
        )}

        {/* SPONSORS GRID */}
        {!isLoading && !error && validSponsors.length > 0 && (
          <div className={styles.sponsorsGrid}>
            {validSponsors.map((sponsor, index) => {
              const hasValidUrl =
                Boolean(sponsor.url) && sponsor.url !== "0";

              const cardContent = (
                <>
                  <div className={styles.sponsorLogo}>
                    <Image
                      src={sponsor.logo}
                      alt={sponsor.name}
                      width={500}
                      height={300}
                      sizes="(max-width: 768px) 100vw, (max-width: 1100px) 50vw, 33vw"
                    />
                  </div>

                  <div className={styles.sponsorFooter}>
                    <div className={styles.sponsorInfo}>
                      <span className={styles.sponsorLabel}>
                        {t.sponsorLabel}
                      </span>

                      <h3>{sponsor.name}</h3>
                    </div>

                    {hasValidUrl && (
                      <span className={styles.sponsorArrow}>
                        <ArrowUpRight
                          size={15}
                          strokeWidth={1.4}
                        />
                      </span>
                    )}
                  </div>
                </>
              );

              return (
                <article
                  key={sponsor.id}
                  className={styles.sponsorCard}
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  {hasValidUrl ? (
                    <a
                      href={sponsor.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.sponsorLink}
                      aria-label={t.visitSponsor.replace(
                        "{name}",
                        sponsor.name
                      )}
                    >
                      {cardContent}
                    </a>
                  ) : (
                    <div className={styles.sponsorLink}>
                      {cardContent}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* API PAGINATION: ALWAYS SHOW, INCLUDING PAGE 1 */}
        {!isLoading && !error && validSponsors.length > 0 && (
          <nav
            className={styles.pagination}
            aria-label={t.paginationLabel}
          >
            <button
              type="button"
              className={styles.paginationArrow}
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage <= 1}
              aria-label={t.previousPage}
            >
              {locale === "ar" ? "→" : "←"}
            </button>

            <div className={styles.paginationPages}>
              {Array.from({ length: totalPages }, (_, index) => {
                const page = index + 1;

                return (
                  <button
                    key={page}
                    type="button"
                    className={`${styles.paginationPage} ${
                      currentPage === page
                        ? styles.paginationPageActive
                        : ""
                    }`}
                    onClick={() => goToPage(page)}
                    aria-label={t.goToPage.replace(
                      "{page}",
                      String(page)
                    )}
                    aria-current={
                      currentPage === page ? "page" : undefined
                    }
                  >
                    {formatPageNumber(page)}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className={styles.paginationArrow}
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage >= totalPages}
              aria-label={t.nextPage}
            >
              {locale === "ar" ? "←" : "→"}
            </button>
          </nav>
        )}
      </section>
    </main>
  );
}
