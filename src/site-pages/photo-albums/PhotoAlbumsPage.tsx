"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  getGalleryAlbums,
  type GalleryAlbum,
} from "@/services/photoAlbums";
import styles from "./PhotoAlbumsPage.module.css";

export default function PhotoAlbumsPage() {
  const { locale } = useLanguage();

  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadAlbums() {
      try {
        setIsLoading(true);
        setError(null);

        const result = await getGalleryAlbums(locale);

        if (cancelled) {
          return;
        }

        setAlbums(result);
      } catch (err) {
        if (cancelled) {
          return;
        }

        console.error(
          "Failed to load photo albums:",
          err,
        );

        setError("Unable to load photo albums.");
        setAlbums([]);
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
  }, [locale]);

  const featuredAlbum = albums[0] ?? null;
  const remainingAlbums = albums.slice(1);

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

              <span>THROUGH THE LENS</span>
            </div>

            <h1>Photo Albums</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">Home</Link>

              <span>/</span>

              <span>Photo Albums</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          ALBUMS SECTION
          ===================================================== */}

      <section className={styles.albumsSection}>
        <div className={styles.albumsContainer}>
          {/* =================================================
              LOADING
              ================================================= */}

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

          {/* =================================================
              ERROR
              ================================================= */}

          {!isLoading && error && (
            <div className={styles.emptyState}>
              <span className={styles.emptyEyebrow}>
                PHOTO ARCHIVE
              </span>

              <h2>Something went wrong.</h2>

              <p>{error}</p>
            </div>
          )}

          {/* =================================================
              EMPTY
              ================================================= */}

          {!isLoading &&
            !error &&
            albums.length === 0 && (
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

          {/* =================================================
              CONTENT
              ================================================= */}

          {!isLoading &&
            !error &&
            albums.length > 0 && (
              <>
                {/* ---------------------------------------------
                    FEATURED ALBUM
                    --------------------------------------------- */}

                {featuredAlbum && (
                  <Link
                    href={`/media/photo-gallery/${featuredAlbum.id}`}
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
                        <span>01</span>

                        <span
                          className={styles.featuredTopLine}
                        />

                        <span>FEATURED ALBUM</span>
                      </div>

                      <div className={styles.featuredView}>
                        <span>VIEW ALBUM</span>

                        <span
                          className={styles.featuredArrow}
                        >
                          ↗
                        </span>
                      </div>
                    </div>

                    <div className={styles.featuredInfo}>
                      <div className={styles.albumMeta}>
                        <span>
                          SEASON {featuredAlbum.SEASON}
                        </span>

                        <span
                          className={styles.metaDivider}
                        />

                        <span>
                          {String(
                            featuredAlbum.photos_count,
                          ).padStart(2, "0")}{" "}
                          PHOTOS
                        </span>
                      </div>

                      <h3>{featuredAlbum.title}</h3>

                      <span
                        className={styles.featuredNumber}
                      >
                        01
                      </span>
                    </div>
                  </Link>
                )}

                {/* ---------------------------------------------
                    ALBUM GRID
                    --------------------------------------------- */}

                {remainingAlbums.length > 0 && (
                  <div className={styles.albumGrid}>
                    {remainingAlbums.map(
                      (album, index) => (
                        <Link
                          key={album.id}
                          href={`/media/photo-gallery/${album.id}`}
                          className={styles.albumItem}
                        >
                          <div
                            className={
                              styles.albumImage
                            }
                          >
                            <Image
                              src={album.cover}
                              alt={album.title}
                              fill
                              sizes="(max-width: 768px) 100vw, 50vw"
                            />

                            <div
                              className={
                                styles.albumImageOverlay
                              }
                            />

                            <span
                              className={
                                styles.albumIndex
                              }
                            >
                              {String(index + 2).padStart(
                                2,
                                "0",
                              )}
                            </span>

                            <span
                              className={
                                styles.albumView
                              }
                            >
                              VIEW
                              <span>↗</span>
                            </span>
                          </div>

                          <div
                            className={
                              styles.albumInfo
                            }
                          >
                            <div
                              className={
                                styles.albumMeta
                              }
                            >
                              <span>
                                SEASON {album.SEASON}
                              </span>

                              <span
                                className={
                                  styles.metaDivider
                                }
                              />

                              <span>
                                {String(
                                  album.photos_count,
                                ).padStart(2, "0")}{" "}
                                PHOTOS
                              </span>
                            </div>

                            <div
                              className={
                                styles.albumTitleRow
                              }
                            >
                              <h3>
                                {album.title}
                              </h3>

                              <span
                                className={
                                  styles.albumArrow
                                }
                              >
                                ↗
                              </span>
                            </div>
                          </div>
                        </Link>
                      ),
                    )}
                  </div>
                )}

                {/* ---------------------------------------------
                    PAGINATION UI ONLY
                    --------------------------------------------- */}

                <div className={styles.pagination}>
                  <button
                    type="button"
                    className={
                      styles.paginationArrow
                    }
                    disabled
                    aria-label="Previous page"
                  >
                    ←
                  </button>

                  <div
                    className={
                      styles.paginationPages
                    }
                  >
                    <button
                      type="button"
                      className={`${styles.paginationPage} ${styles.paginationPageActive}`}
                      aria-current="page"
                    >
                      01
                    </button>
                  </div>

                  <button
                    type="button"
                    className={
                      styles.paginationArrow
                    }
                    disabled
                    aria-label="Next page"
                  >
                    →
                  </button>
                </div>
              </>
            )}
        </div>
      </section>
    </main>
  );
}