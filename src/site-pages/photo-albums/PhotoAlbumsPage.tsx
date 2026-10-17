"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import {
  getGalleryAlbums,
  type GalleryAlbum,
  type GalleryAlbumsPagination,
} from "@/services/site/photoAlbums";

import styles from "./PhotoAlbumsPage.module.css";

export default function PhotoAlbumsPage() {
  const { locale } = useLanguage();

  const t =
    locale === "ar"
      ? arMessages.photoAlbums
      : enMessages.photoAlbums;

  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);

  const [pagination, setPagination] =
    useState<GalleryAlbumsPagination | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadAlbums() {
      try {
        setIsLoading(true);
        setError(null);

        const result = await getGalleryAlbums(
          locale,
          currentPage,
        );

        if (cancelled) {
          return;
        }

        setAlbums(result.data);
        setPagination(result.meta);
        setCurrentPage(result.meta.current_page);
      } catch (err) {
        if (cancelled) {
          return;
        }

        console.error("Failed to load photo albums:", err);

        setError("Unable to load photo albums.");
        setAlbums([]);
        setPagination(null);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadAlbums();

    return () => {
      cancelled = true;
    };
  }, [locale, currentPage]);

  const totalPages = pagination?.last_page ?? 1;
  const perPage = pagination?.per_page ?? albums.length;

  const firstAlbumNumber =
    (currentPage - 1) * perPage + 1;

  const featuredAlbum = albums[0] ?? null;
  const remainingAlbums = albums.slice(1);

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

  return (
    <main
      className={styles.page}
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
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

      {/* ALBUMS SECTION */}
      <section className={styles.albumsSection}>
        <div className={styles.albumsContainer}>
          {/* LOADING */}
          {isLoading && (
            <>
              {/* Featured skeleton */}
              <div className={styles.featuredAlbumSkeleton}>
                <div className={styles.featuredImageSkeleton}>
                  <div
                    className={`${styles.skeleton} ${styles.skeletonFeaturedImage}`}
                  />

                  <div className={styles.skeletonFeaturedTop}>
                    <div
                      className={`${styles.skeleton} ${styles.skeletonFeaturedNumber}`}
                    />

                    <div
                      className={`${styles.skeleton} ${styles.skeletonFeaturedLine}`}
                    />

                    <div
                      className={`${styles.skeleton} ${styles.skeletonFeaturedLabel}`}
                    />
                  </div>

                  <div
                    className={`${styles.skeleton} ${styles.skeletonFeaturedView}`}
                  />
                </div>

                <div className={styles.featuredInfoSkeleton}>
                  <div
                    className={`${styles.skeleton} ${styles.skeletonMeta}`}
                  />

                  <div
                    className={`${styles.skeleton} ${styles.skeletonFeaturedTitle}`}
                  />

                  <div
                    className={`${styles.skeleton} ${styles.skeletonFeaturedTitleShort}`}
                  />
                </div>
              </div>

              {/* Album grid skeleton */}
              <div className={styles.albumGrid}>
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className={styles.albumItemSkeleton}
                  >
                    <div className={styles.albumImageSkeleton}>
                      <div
                        className={`${styles.skeleton} ${styles.skeletonAlbumImage}`}
                      />

                      <div
                        className={`${styles.skeleton} ${styles.skeletonAlbumIndex}`}
                      />

                      <div
                        className={`${styles.skeleton} ${styles.skeletonAlbumView}`}
                      />
                    </div>

                    <div className={styles.albumInfoSkeleton}>
                      <div
                        className={`${styles.skeleton} ${styles.skeletonMeta}`}
                      />

                      <div
                        className={`${styles.skeleton} ${styles.skeletonAlbumTitle}`}
                      />

                      <div
                        className={`${styles.skeleton} ${styles.skeletonAlbumTitleShort}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ERROR */}
          {!isLoading && error && (
            <div className={styles.emptyState}>
              <span className={styles.emptyEyebrow}>
                PHOTO ARCHIVE
              </span>

              <h2>Something went wrong.</h2>

              <p>{error}</p>
            </div>
          )}

          {/* EMPTY */}
          {!isLoading && !error && albums.length === 0 && (
            <div className={styles.emptyState}>
              <span className={styles.emptyEyebrow}>
                PHOTO ARCHIVE
              </span>

              <h2>No albums available.</h2>

              <p>
                There are currently no photo albums
                available in the gallery.
              </p>
            </div>
          )}

          {/* CONTENT */}
          {!isLoading && !error && albums.length > 0 && (
            <>
              {/* FEATURED ALBUM */}
              {featuredAlbum && (
                <Link
                  href={`/media/photo-gallery/details/?id=${featuredAlbum.id}`}
                  className={styles.featuredAlbum}
                >
                  <div className={styles.featuredImage}>
                    <Image
                      src={featuredAlbum.cover}
                      alt={featuredAlbum.title}
                      fill
                      priority
                      sizes="(max-width: 768px) 100vw, 68vw"
                    />

                    <div className={styles.featuredOverlay} />

                    <div className={styles.featuredTop}>
                      <span>
                        {String(firstAlbumNumber).padStart(2, "0")}
                      </span>

                      <span className={styles.featuredTopLine} />

                      <span>FEATURED ALBUM</span>
                    </div>

                    <div className={styles.featuredView}>
                      <span>VIEW ALBUM</span>

                      <span className={styles.featuredArrow}>
                        ↗
                      </span>
                    </div>
                  </div>

                  <div className={styles.featuredInfo}>
                    <div className={styles.albumMeta}>
                      <span>
                        SEASON {featuredAlbum.SEASON}
                      </span>

                      <span className={styles.metaDivider} />

                      <span>
                        {String(
                          featuredAlbum.photos_count,
                        ).padStart(2, "0")}{" "}
                        PHOTOS
                      </span>
                    </div>

                    <h3>{featuredAlbum.title}</h3>

                    <span className={styles.featuredNumber}>
                      {String(firstAlbumNumber).padStart(2, "0")}
                    </span>
                  </div>
                </Link>
              )}

              {/* ALBUM GRID */}
              {remainingAlbums.length > 0 && (
                <div className={styles.albumGrid}>
                  {remainingAlbums.map((album, index) => {
                    const albumNumber =
                      firstAlbumNumber + index + 1;

                    return (
                      <Link
                        key={album.id}
                        href={`/media/photo-gallery/details/?id=${album.id}`}
                        className={styles.albumItem}
                      >
                        <div className={styles.albumImage}>
                          <Image
                            src={album.cover}
                            alt={album.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                          />

                          <div
                            className={styles.albumImageOverlay}
                          />

                          <span className={styles.albumIndex}>
                            {String(albumNumber).padStart(2, "0")}
                          </span>

                          <span className={styles.albumView}>
                            VIEW
                            <span>↗</span>
                          </span>
                        </div>

                        <div className={styles.albumInfo}>
                          <div className={styles.albumMeta}>
                            <span>
                              SEASON {album.SEASON}
                            </span>

                            <span className={styles.metaDivider} />

                            <span>
                              {String(
                                album.photos_count,
                              ).padStart(2, "0")}{" "}
                              PHOTOS
                            </span>
                          </div>

                          <div className={styles.albumTitleRow}>
                            <h3>{album.title}</h3>

                            <span className={styles.albumArrow}>
                              ↗
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* API PAGINATION */}
              {pagination && albums.length > 0 && (
                <div className={styles.pagination}>
                  <button
                    type="button"
                    className={styles.paginationArrow}
                    disabled={
                      isLoading ||
                      pagination.current_page <= 1
                    }
                    onClick={() =>
                      goToPage(currentPage - 1)
                    }
                    aria-label="Previous page"
                  >
                    ←
                  </button>

                  <div className={styles.paginationPages}>
                    {Array.from(
                      { length: totalPages },
                      (_, index) => index + 1,
                    ).map((page) => (
                      <button
                        key={page}
                        type="button"
                        className={`${styles.paginationPage} ${
                          page === pagination.current_page
                            ? styles.paginationPageActive
                            : ""
                        }`}
                        onClick={() => goToPage(page)}
                        disabled={isLoading}
                        aria-current={
                          page === pagination.current_page
                            ? "page"
                            : undefined
                        }
                        aria-label={`Go to page ${page}`}
                      >
                        {String(page).padStart(2, "0")}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className={styles.paginationArrow}
                    disabled={
                      isLoading ||
                      pagination.current_page >= totalPages
                    }
                    onClick={() =>
                      goToPage(currentPage + 1)
                    }
                    aria-label="Next page"
                  >
                    →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}
