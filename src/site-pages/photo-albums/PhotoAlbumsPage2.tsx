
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
} from "@/services/site/photoAlbums2";

import styles from "./PhotoAlbumsPage.module.css";
import InnerPageHeader from "@/components/shared/InnerPageHeader/InnerPageHeader";

export default function PhotoAlbumsPage() {
  const { locale } = useLanguage();

  const t =
    locale === "ar"
      ? arMessages.photoAlbums
      : enMessages.photoAlbums;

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

        if (cancelled) return;

        setAlbums(result.data);
      } catch (err) {
        if (cancelled) return;

        console.error("Failed to load photo albums:", err);

        setError(t.loadError);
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

  return (
    <main
      className={styles.page}
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      {/* PAGE HEADER */}
      <InnerPageHeader
        title={t.title}
        homeLabel={t.home}
        backgroundImage="/images/gallery.webp"
      />

      {/* ALBUMS SECTION */}
      <section className={styles.albumsSection}>
        <div className={styles.albumsContainer}>

          {/* LOADING */}
          {isLoading && (
            <div className={styles.albumGrid}>
              {Array.from({ length: 4 }).map((_, index) => (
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
          )}

          {/* ERROR */}
          {!isLoading && error && (
            <div className={styles.emptyState}>
              <span className={styles.emptyEyebrow}>
                {t.photoArchive}
              </span>

              <h2>{t.somethingWentWrong}</h2>

              <p>{error}</p>
            </div>
          )}

          {/* EMPTY */}
          {!isLoading && !error && albums.length === 0 && (
            <div className={styles.emptyState}>
              <span className={styles.emptyEyebrow}>
                {t.photoArchive}
              </span>

              <h2>{t.noAlbumsAvailable}</h2>

              <p>{t.emptyDescription}</p>
            </div>
          )}

          {/* SEASONS GRID */}
          {!isLoading && !error && albums.length > 0 && (
            <div className={styles.albumGrid}>
              {albums.map((album, index) => {
                // Get the image of the first category only
                const cover =
                  album.categories?.[0]?.image?.url;

                return (
                  <Link
                    key={album.id}
                    href={`/media/photo-gallery2/details2/?id=${album.id}&title=${encodeURIComponent(
                      album.title,
                    )}`}
                    className={styles.albumItem}
                  >
                    {/* SEASON IMAGE */}
                    <div className={styles.albumImage}>
                      {cover && (
                        <Image
                          src={cover}
                          alt={album.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                        />
                      )}

                      <div
                        className={styles.albumImageOverlay}
                      />

                      <span className={styles.albumIndex}>
                        {locale === "ar"
                          ? String(index + 1).replace(
                              /[0-9]/g,
                              (digit) =>
                                "٠١٢٣٤٥٦٧٨٩"[Number(digit)],
                            ).padStart(2, "٠")
                          : String(index + 1).padStart(2, "0")}
                      </span>

                      <span className={styles.albumView}>
                        {t.view}
                        <span>↗</span>
                      </span>
                    </div>

                    {/* SEASON INFO */}
                    <div className={styles.albumInfo}>
                      <div className={styles.albumMeta}>
                        <span>{t.photoArchive}</span>

                        <span
                          className={styles.metaDivider}
                        />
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

        </div>
      </section>
    </main>
  );
}
