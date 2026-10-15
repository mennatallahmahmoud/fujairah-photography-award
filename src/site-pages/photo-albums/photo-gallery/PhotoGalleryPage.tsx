"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import { imagePath } from "@/services/imagePath";
import {
  getGalleryAlbum,
  type GalleryAlbum,
} from "@/services/photoGallery";
import styles from "./PhotoGalleryPage.module.css";

type PhotoGalleryPageProps = {
  albumId: string;
};

const AUTO_PLAY_DELAY = 3000;

export default function PhotoGalleryPage({
  albumId,
}: PhotoGalleryPageProps) {
  const { locale } = useLanguage();

  const t =
    locale === "ar"
      ? arMessages.photoGallery
      : enMessages.photoGallery;

  const [album, setAlbum] = useState<GalleryAlbum | null>(
    null,
  );

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadAlbum() {
      try {
        setIsLoading(true);
        setError(null);

        if (
          !albumId.trim() ||
          !Number.isFinite(Number(albumId)) ||
          Number(albumId) <= 0
        ) {
          setAlbum(null);
          setError("Unable to load this photo gallery.");
          return;
        }

        const result = await getGalleryAlbum(
          locale,
          Number(albumId),
        );

        if (cancelled) {
          return;
        }

        setAlbum(result.data);
        setActiveIndex(0);
        setTrackIndex(0);
      } catch (err) {
        if (cancelled) {
          return;
        }

        console.error(
          "Failed to load photo gallery:",
          err,
        );

        setError("Unable to load this photo gallery.");
        setAlbum(null);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadAlbum();

    return () => {
      cancelled = true;
    };
  }, [locale, albumId]);

  const galleryImages = album?.photos ?? [];
  const totalImages = galleryImages.length;

  const infiniteImages =
    totalImages > 0
      ? [
          ...galleryImages,
          ...galleryImages,
          ...galleryImages,
        ]
      : [];

  const goToImage = useCallback(
    (index: number) => {
      if (totalImages === 0) {
        return;
      }

      setIsTransitioning(true);
      setActiveIndex(index);
      setTrackIndex(totalImages + index);
    },
    [totalImages],
  );

  const goToNext = useCallback(() => {
    if (totalImages === 0) {
      return;
    }

    setIsTransitioning(true);

    setActiveIndex((current) => {
      const next = current + 1;

      return next >= totalImages ? 0 : next;
    });

    setTrackIndex((current) => current + 1);
  }, [totalImages]);

  useEffect(() => {
    if (totalImages === 0) {
      return;
    }

    if (trackIndex >= totalImages * 2) {
      const timeout = window.setTimeout(() => {
        setIsTransitioning(false);
        setTrackIndex(totalImages);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setIsTransitioning(true);
          });
        });
      }, 720);

      return () => window.clearTimeout(timeout);
    }

    if (trackIndex < totalImages) {
      const timeout = window.setTimeout(() => {
        setIsTransitioning(false);
        setTrackIndex(totalImages * 2 - 1);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setIsTransitioning(true);
          });
        });
      }, 720);

      return () => window.clearTimeout(timeout);
    }
  }, [trackIndex, totalImages]);

  useEffect(() => {
    if (
      isPaused ||
      isLoading ||
      totalImages <= 1
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      goToNext();
    }, AUTO_PLAY_DELAY);

    return () => {
      window.clearInterval(interval);
    };
  }, [
    goToNext,
    isPaused,
    isLoading,
    totalImages,
  ]);

  const activeImage =
    galleryImages[activeIndex] ?? null;

  return (
    <main
      className={styles.page}
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      {/* =====================================================
          PAGE HEADER
          ===================================================== */}

      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            {isLoading ? (
              <>
                <div className={styles.skeletonHeaderEyebrow} />

                <div className={styles.skeletonHeaderTitle} />

                <div className={styles.skeletonBreadcrumb} />
              </>
            ) : (
              <>
                <div className={styles.eyebrow}>
                  <span
                    className={styles.eyebrowLine}
                  />

                  <span>{t.eyebrow}</span>
                </div>

                {/* Album title comes from the API */}
                <h1>
                  {album?.title ?? "Photo Gallery"}
                </h1>

                <div className={styles.breadcrumb}>
                  <Link href="/">{t.home}</Link>

                  <span>/</span>

                  <Link href="/media/photo-gallery">
                    {t.albums}
                  </Link>

                  <span>/</span>

                  {/* Album title comes from the API */}
                  <span>
                    {album?.title ?? "Photo Gallery"}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================
          ERROR
          ===================================================== */}

      {!isLoading && error && (
        <section className={styles.emptyStateSection}>
          <div className={styles.emptyState}>
            <span className={styles.emptyEyebrow}>
              PHOTO ARCHIVE
            </span>

            <h2>Something went wrong.</h2>

            <p>{error}</p>

            <Link
              href="/media/photo-gallery"
              className={styles.backButton}
            >
              BACK TO PHOTO ALBUMS
            </Link>
          </div>
        </section>
      )}

      {/* =====================================================
          EMPTY
          ===================================================== */}

      {!isLoading &&
        !error &&
        album &&
        totalImages === 0 && (
          <section
            className={styles.emptyStateSection}
          >
            <div className={styles.emptyState}>
              <span className={styles.emptyEyebrow}>
                PHOTO ARCHIVE
              </span>

              <h2>No photos available.</h2>

              <p>
                This album does not contain any
                photos yet.
              </p>

              <Link
                href="/media/photo-gallery"
                className={styles.backButton}
              >
                BACK TO PHOTO ALBUMS
              </Link>
            </div>
          </section>
        )}

      {/* =====================================================
          LOADING SKELETON
          ===================================================== */}

      {isLoading && (
        <>
          <section className={styles.viewer}>
            <div className={styles.viewerHeading}>
              <div className={styles.viewerHeadingLeft}>
                <div
                  className={`${styles.skeleton} ${styles.skeletonViewerEyebrow}`}
                />

                <div
                  className={`${styles.skeleton} ${styles.skeletonViewerAccent}`}
                />
              </div>

              <div
                className={`${styles.skeleton} ${styles.skeletonCounter}`}
              />
            </div>

            <div className={styles.photoPresentation}>
              <div className={styles.photoNumberSkeleton}>
                <div
                  className={`${styles.skeleton} ${styles.skeletonFrameLabel}`}
                />

                <div
                  className={`${styles.skeleton} ${styles.skeletonFrameNumber}`}
                />
              </div>

              <div className={styles.mainImageFrame}>
                <div
                  className={`${styles.skeleton} ${styles.skeletonMainImage}`}
                />
              </div>
            </div>

            <div className={styles.viewerFooter}>
              <div
                className={`${styles.skeleton} ${styles.skeletonFooterLine}`}
              />

              <div
                className={`${styles.skeleton} ${styles.skeletonFooterText}`}
              />
            </div>
          </section>

          <section className={styles.filmSection}>
            <div className={styles.filmStrip}>
              <div
                className={`${styles.skeleton} ${styles.skeletonFilmStrip}`}
              />
            </div>
          </section>
        </>
      )}

      {/* =====================================================
          GALLERY
          ===================================================== */}

      {!isLoading &&
        !error &&
        album &&
        activeImage &&
        totalImages > 0 && (
          <>
            {/* ---------------------------------------------
                FEATURED PHOTOGRAPH
                --------------------------------------------- */}

            <section className={styles.viewer}>
              <div className={styles.viewerHeading}>
                <div
                  className={
                    styles.viewerHeadingLeft
                  }
                >
                  <span
                    className={
                      styles.viewerEyebrow
                    }
                  >
                    {t.selectedPhotograph}
                  </span>

                  <span
                    className={
                      styles.viewerAccent
                    }
                  />
                </div>

                <div
                  className={
                    styles.viewerCounter
                  }
                >
                  <span
                    className={
                      styles.currentNumber
                    }
                  >
                    {String(
                      activeIndex + 1,
                    ).padStart(2, "0")}
                  </span>

                  <span
                    className={
                      styles.counterDivider
                    }
                  >
                    —
                  </span>

                  <span>
                    {String(
                      totalImages,
                    ).padStart(2, "0")}
                  </span>
                </div>
              </div>

              <div className={styles.photoPresentation}>
                <div
                  className={styles.photoNumber}
                >
                  <span>FRAME</span>

                  <strong>
                    {String(
                      activeIndex + 1,
                    ).padStart(2, "0")}
                  </strong>
                </div>

                <div
                  className={
                    styles.mainImageFrame
                  }
                >
                  <div
                    key={activeImage.id}
                    className={
                      styles.mainImageWrapper
                    }
                  >
                    <Image
                      src={activeImage.image}
                      alt={
                        activeImage.title !== "0"
                          ? activeImage.title
                          : `${album.title} - Frame ${
                              activeIndex + 1
                            }`
                      }
                      fill
                      priority={
                        activeIndex === 0
                      }
                      sizes="(max-width: 768px) 94vw, 1050px"
                    />

                    <div
                      className={
                        styles.imageShade
                      }
                    />
                  </div>
                </div>
              </div>

              <div
                className={styles.viewerFooter}
              >
                <div
                  className={
                    styles.viewerFooterLine
                  }
                />

                <div
                  className={
                    styles.viewerFooterContent
                  }
                >
                  <span>
                    {album.title.toUpperCase()}
                  </span>

                  <span>
                    {String(
                      activeIndex + 1,
                    ).padStart(2, "0")}{" "}
                    /{" "}
                    {String(
                      totalImages,
                    ).padStart(2, "0")}
                  </span>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------
                FILM STRIP
                --------------------------------------------- */}

            <section className={styles.filmSection}>
              <div
                className={styles.filmStrip}
                onMouseEnter={() =>
                  setIsPaused(true)
                }
                onMouseLeave={() =>
                  setIsPaused(false)
                }
              >
                <div
                  className={styles.perforations}
                  aria-hidden="true"
                >
                  {Array.from({
                    length: 70,
                  }).map((_, index) => (
                    <span
                      key={`top-${index}`}
                    />
                  ))}
                </div>

                <div
                  className={
                    styles.thumbnailViewport
                  }
                >
                  <div
                    className={`${styles.thumbnailTrack} ${
                      isTransitioning
                        ? styles.trackTransition
                        : ""
                    }`}
                    style={
                      {
                        "--track-index":
                          trackIndex,
                      } as React.CSSProperties
                    }
                  >
                    {infiniteImages.map(
                      (photo, index) => {
                        const originalIndex =
                          index % totalImages;

                        const isActive =
                          index === trackIndex;

                        return (
                          <button
                            key={`${photo.id}-${index}`}
                            type="button"
                            aria-label={`View image ${
                              originalIndex + 1
                            }`}
                            aria-current={
                              isActive
                                ? "true"
                                : undefined
                            }
                            className={`${styles.thumbnail} ${
                              isActive
                                ? styles.active
                                : ""
                            }`}
                            onClick={() =>
                              goToImage(
                                originalIndex,
                              )
                            }
                          >
                            <Image
                              src={photo.image}
                              alt={
                                photo.title !== "0"
                                  ? photo.title
                                  : `${album.title} - Frame ${
                                      originalIndex + 1
                                    }`
                              }
                              fill
                              sizes="116px"
                            />

                            <span
                              className={
                                styles.thumbnailNumber
                              }
                            >
                              {String(
                                originalIndex + 1,
                              ).padStart(2, "0")}
                            </span>
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>

                <div
                  className={styles.perforations}
                  aria-hidden="true"
                >
                  {Array.from({
                    length: 70,
                  }).map((_, index) => (
                    <span
                      key={`bottom-${index}`}
                    />
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
    </main>
  );
}