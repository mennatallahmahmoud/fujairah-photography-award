"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import styles from "./SponsorsPage.module.css";

type Sponsor = {
  id: number;
  name: string;
  logo: string;
  url: string;
};

const PAGE_SIZE = 6;

const sponsors: Sponsor[] = [
  {
    id: 229,
    name: "Bright مديا",
    logo: "/images/BMTradeMarketing_2023_30grados_color.avif",
    url: "https://www.brightmedia.com/",
  },
  {
    id: 228,
    name: "Global Solutions",
    logo: "/images/BMTradeMarketing_2023_30grados_color.avif",
    url: "https://globalsolutions.com/",
  },
  {
    id: 227,
    name: "TechVision",
    logo: "/images/tvg_logo.png",
    url: "https://techvision.com/",
  },
];

export default function SponsorsPage() {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(
    1,
    Math.ceil(sponsors.length / PAGE_SIZE)
  );

  const safeCurrentPage = Math.min(
    currentPage,
    totalPages
  );

  const paginatedSponsors = sponsors.slice(
    (safeCurrentPage - 1) * PAGE_SIZE,
    safeCurrentPage * PAGE_SIZE
  );

  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);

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

      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>SPONSORS BEHIND THE VISION</span>
            </div>

            <h1>Sponsors</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">Home</Link>
              <span>/</span>
              <span>Sponsors</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          SPONSORS SECTION
          ===================================================== */}

      <section className={styles.sponsorsSection}>
        {/* ===================================================
            SECTION HEADING
            =================================================== */}

        {sponsors.length > 0 && (
          <div className={styles.sectionHeading}>
            <span>OUR</span>
            <h2>SPONSORS</h2>
          </div>
        )}

        {/* ===================================================
            SPONSORS GRID
            =================================================== */}

        {paginatedSponsors.length > 0 ? (
          <div className={styles.sponsorsGrid}>
            {paginatedSponsors.map((sponsor, index) => (
              <article
                key={sponsor.id}
                className={styles.sponsorCard}
                style={{
                  animationDelay: `${index * 80}ms`,
                }}
              >
                <a
                  href={sponsor.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.sponsorLink}
                  aria-label={`Visit ${sponsor.name}`}
                >
                  <div className={styles.sponsorLogo}>
                    <Image
                      src={sponsor.logo}
                      alt={sponsor.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1100px) 50vw, 33vw"
                    />
                  </div>

                  <div className={styles.sponsorFooter}>
                    <div className={styles.sponsorInfo}>
                      <span className={styles.sponsorLabel}>
                        Sponsor
                      </span>

                      <h3>{sponsor.name}</h3>
                    </div>

                    <span className={styles.sponsorArrow}>
                      <ArrowUpRight
                        size={15}
                        strokeWidth={1.4}
                      />
                    </span>
                  </div>
                </a>
              </article>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <span>NO SPONSORS FOUND</span>

            <p>
              There are currently no sponsors available.
            </p>
          </div>
        )}

        {/* ===================================================
            PAGINATION
            =================================================== */}

            {sponsors.length > 0 && (
            <div className={styles.pagination}>
                <button
                type="button"
                className={styles.paginationArrow}
                onClick={() =>
                    setCurrentPage((page) => Math.max(page - 1, 1))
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
                        className={`${styles.paginationPage} ${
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
                disabled={safeCurrentPage === totalPages}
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