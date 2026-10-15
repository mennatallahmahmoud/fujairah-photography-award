"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import {
  getGalleryVideos,
  type GalleryVideo,
} from "@/services/videoGallery";
import styles from "./VideoGalleryPage.module.css";
import { imagePath } from "@/services/imagePath";

function getYouTubeVideoId(
  url: string | null | undefined,
): string | null {
  if (!url || url === "0") {
    return null;
  }

  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.hostname === "youtu.be") {
      return parsedUrl.pathname.slice(1) || null;
    }

    if (
      parsedUrl.hostname === "www.youtube.com" ||
      parsedUrl.hostname === "youtube.com"
    ) {
      if (parsedUrl.pathname === "/watch") {
        return parsedUrl.searchParams.get("v");
      }

      if (parsedUrl.pathname.startsWith("/embed/")) {
        return parsedUrl.pathname.split("/embed/")[1] || null;
      }

      if (parsedUrl.pathname.startsWith("/shorts/")) {
        return parsedUrl.pathname.split("/shorts/")[1] || null;
      }
    }

    return null;
  } catch {
    return null;
  }
}

function getVideoId(video: GalleryVideo): string | null {
  if (video.youtube_id) {
    return video.youtube_id;
  }

  return getYouTubeVideoId(video.youtube_url);
}

export default function VideoGalleryPage() {
  const { locale } = useLanguage();

  const t =
    locale === "ar"
      ? arMessages.videoGallery
      : enMessages.videoGallery;

  const [videos, setVideos] = useState<GalleryVideo[]>([]);
  const [activeVideoId, setActiveVideoId] = useState<number | null>(
    null,
  );

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadVideos() {
      try {
        setIsLoading(true);
        setError(null);

        const result = await getGalleryVideos(locale);

        if (cancelled) {
          return;
        }

        setVideos(result);

        if (result.length > 0) {
          setActiveVideoId(result[0].id);
        } else {
          setActiveVideoId(null);
        }
      } catch (err) {
        if (cancelled) {
          return;
        }

        console.error(
          "Failed to load gallery videos:",
          err,
        );

        setError("Unable to load videos.");
        setVideos([]);
        setActiveVideoId(null);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadVideos();

    return () => {
      cancelled = true;
    };
  }, [locale]);

  const activeVideo = useMemo(() => {
    return (
      videos.find(
        (video) => video.id === activeVideoId,
      ) ??
      videos[0] ??
      null
    );
  }, [videos, activeVideoId]);

  const activeYouTubeId = activeVideo
    ? getVideoId(activeVideo)
    : null;

  const activeVideoIndex = activeVideo
    ? videos.findIndex(
        (video) => video.id === activeVideo.id,
      )
    : -1;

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

      {/* =====================================================
          VIDEO GALLERY
          ===================================================== */}

      <section className={styles.videoSection}>
        <div className={styles.sectionPattern} />

        <div className={styles.videoLayout}>
          {/* =================================================
              LOADING
              ================================================= */}

          {isLoading && (
            <div className={styles.videoTop}>
              {/* MAIN VIDEO SKELETON */}
              <div className={styles.mainColumn}>
                <div className={styles.mainVideoFrame}>
                  <div
                    className={`${styles.skeleton} ${styles.skeletonMainVideo}`}
                  />

                  <div className={styles.skeletonMainOverlay}>
                    <div
                      className={`${styles.skeleton} ${styles.skeletonMainMeta}`}
                    />

                    <div
                      className={`${styles.skeleton} ${styles.skeletonMainTitle}`}
                    />

                    <div
                      className={`${styles.skeleton} ${styles.skeletonMainTitleShort}`}
                    />
                  </div>
                </div>
              </div>

              {/* VIDEO STRIP SKELETON */}
              <div className={styles.videoStrip}>
                <div className={styles.stripHeader}>
                  <div
                    className={`${styles.skeleton} ${styles.skeletonStripHeader}`}
                  />

                  <div
                    className={`${styles.skeleton} ${styles.skeletonStripCount}`}
                  />
                </div>

                <div className={styles.stripList}>
                  {Array.from({ length: 4 }).map(
                    (_, index) => (
                      <div
                        key={index}
                        className={
                          styles.videoItemSkeleton
                        }
                      >
                        <div
                          className={`${styles.skeleton} ${styles.skeletonThumbnail}`}
                        />

                        <div
                          className={
                            styles.skeletonItemInfo
                          }
                        >
                          <div
                            className={`${styles.skeleton} ${styles.skeletonCategory}`}
                          />

                          <div
                            className={`${styles.skeleton} ${styles.skeletonItemTitle}`}
                          />

                          <div
                            className={`${styles.skeleton} ${styles.skeletonItemTitleShort}`}
                          />
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          )}

          {/* =================================================
              ERROR
              ================================================= */}

          {!isLoading && error && (
            <div className={styles.emptyState}>
              <span className={styles.emptyEyebrow}>
                {t.archive}
              </span>

              <h2>{t.errorTitle}</h2>

              <p>{t.errorMessage}</p>
            </div>
          )}

          {/* =================================================
              EMPTY
              ================================================= */}

          {!isLoading &&
            !error &&
            videos.length === 0 && (
              <div className={styles.emptyState}>
                <span className={styles.emptyEyebrow}>
                  {t.archive}
                </span>

                <h2>{t.emptyTitle}</h2>

                <p>{t.emptyMessage}</p>
              </div>
            )}

          {/* =================================================
              VIDEO CONTENT
              ================================================= */}

          {!isLoading &&
            !error &&
            activeVideo && (
              <>
                <div className={styles.videoTop}>
                  {/* =================================================
                      MAIN VIDEO
                      ================================================= */}

                  <div className={styles.mainColumn}>
                    <div
                      className={
                        styles.mainVideoFrame
                      }
                    >
                      {activeYouTubeId ? (
                        <iframe
                          key={activeYouTubeId}
                          className={
                            styles.youtubeFrame
                          }
                          src={`https://www.youtube.com/embed/${activeYouTubeId}`}
                          title={activeVideo.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />
                      ) : (
                        <div
                          className={
                            styles.noPreview
                          }
                        >
                          <div
                            className={
                              styles.noPreviewContent
                            }
                          >
                            <span
                              className={
                                styles.noPreviewEyebrow
                              }
                            >
                              {t.video}{" "}
                              {String(
                                activeVideoIndex + 1,
                              ).padStart(2, "0")}
                            </span>

                            <div
                              className={
                                styles.noPreviewIcon
                              }
                            >
                              <span
                                className={
                                  styles.noPreviewPlayIcon
                                }
                              />
                            </div>

                            <span
                              className={
                                styles.noPreviewTitle
                              }
                            >
                              {t.noPreview}
                            </span>

                            <span
                              className={
                                styles.noPreviewText
                              }
                            >
                              {t.noPreviewDescription}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* =================================================
                      VIDEO STRIP
                      ================================================= */}

                  <div
                    className={styles.videoStrip}
                  >
                    <div
                      className={
                        styles.stripHeader
                      }
                    >
                      <span>{t.archive}</span>

                      <span
                        className={
                          styles.stripCount
                        }
                      >
                        {String(
                          videos.length,
                        ).padStart(2, "0")}
                      </span>
                    </div>

                    <div
                      className={
                        styles.stripList
                      }
                    >
                      {videos.map(
                        (video, index) => {
                          const isActive =
                            video.id ===
                            activeVideo.id;

                          const youtubeId =
                            getVideoId(video);

                          return (
                            <button
                              key={video.id}
                              type="button"
                              className={`${styles.videoItem} ${
                                isActive
                                  ? styles.videoItemActive
                                  : ""
                              }`}
                              onClick={() =>
                                setActiveVideoId(
                                  video.id,
                                )
                              }
                            >
                              <div
                                className={
                                  styles.thumbnail
                                }
                              >
                                {youtubeId ? (
                                  <Image
                                    src={`https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`}
                                    alt={
                                      video.title
                                    }
                                    fill
                                    sizes="280px"
                                    className={
                                      styles.thumbnailImage
                                    }
                                  />
                                ) : (
                                  <div
                                    className={
                                      styles.thumbnailNoPreview
                                    }
                                  >
                                    <span
                                      className={
                                        styles.thumbnailNoPreviewIcon
                                      }
                                    >
                                      <span
                                        className={
                                          styles.smallPlayIcon
                                        }
                                      />
                                    </span>

                                    <span
                                      className={
                                        styles.thumbnailNoPreviewText
                                      }
                                    >
                                      {t.noPreview}
                                    </span>
                                  </div>
                                )}

                                <div
                                  className={
                                    styles.thumbnailOverlay
                                  }
                                />

                                <span
                                  className={
                                    styles.thumbnailNumber
                                  }
                                >
                                  {String(
                                    index + 1,
                                  ).padStart(2, "0")}
                                </span>
                              </div>

                              <div
                                className={
                                  styles.itemInfo
                                }
                              >
                                <span
                                  className={
                                    styles.itemCategory
                                  }
                                >
                                  {t.season}{" "}
                                  {video.season}
                                </span>

                                <span
                                  className={
                                    styles.itemTitle
                                  }
                                >
                                  {video.title}
                                </span>
                              </div>
                            </button>
                          );
                        },
                      )}
                    </div>
                  </div>
                </div>

                {/* =================================================
                    VIDEO INFORMATION
                    ================================================= */}

                <div
                  className={
                    styles.videoInformation
                  }
                >
                  <div
                    className={
                      styles.videoMeta
                    }
                  >
                    <span>{t.video}</span>

                    <span
                      className={
                        styles.metaDivider
                      }
                    />

                    <span>
                      {t.season}{" "}
                      {activeVideo.season}
                    </span>
                  </div>

                  <div
                    className={
                      styles.videoTitleRow
                    }
                  >
                    <h2>
                      {activeVideo.title}
                    </h2>

                    <div
                      className={
                        styles.videoCounter
                      }
                    >
                      <span
                        className={
                          styles.currentNumber
                        }
                      >
                        {String(
                          activeVideoIndex + 1,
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
                          videos.length,
                        ).padStart(2, "0")}
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}
        </div>
      </section>
    </main>
  );
}
