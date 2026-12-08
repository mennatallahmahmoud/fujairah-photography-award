
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import {
  getSeasonGallery,
  type GalleryCategory,
  type GalleryImage,
} from "@/services/site/photoGallery2";

import InnerPageHeader from "@/components/shared/InnerPageHeader/InnerPageHeader";

import styles from "./PhotoGalleryPage2.module.css";

type PhotoGalleryPageProps = {
  albumId: string;
  albumTitle: string;
};

type GallerySection = {
  id: number;
  slug: string;
  name: string;
  images: GalleryImage[];
};

export default function PhotoGalleryPage({
  albumId,
}: PhotoGalleryPageProps) {
  const { locale } = useLanguage();
  const isArabic = locale === "ar";

  const t =
    locale === "ar"
      ? arMessages.photoGallery
      : enMessages.photoGallery;

  const [sections, setSections] = useState<GallerySection[]>([]);
  const [seasonTitle, setSeasonTitle] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  const [activeImage, setActiveImage] =
    useState<GalleryImage | null>(null);

  // =====================================================
  // LOAD GALLERY
  // =====================================================

  useEffect(() => {
    let cancelled = false;

    async function loadGallery() {
      const seasonId = Number(albumId);

      if (
        !albumId.trim() ||
        !Number.isFinite(seasonId) ||
        seasonId <= 0
      ) {
        setSections([]);
        setSeasonTitle("");
        setError(true);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(false);
        setActiveImage(null);

        const result = await getSeasonGallery(seasonId);

        if (cancelled) return;

        setSeasonTitle(result.data.season.title);

        const gallerySections: GallerySection[] =
          result.data.categories.map(
            (category: GalleryCategory) => ({
              id: category.id,
              slug: category.slug,
              name: category.name,
              images: category.images,
            }),
          );

        setSections(gallerySections);
      } catch (err) {
        if (cancelled) return;

        console.error("Failed to load photo gallery:", err);

        setSections([]);
        setSeasonTitle("");
        setError(true);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadGallery();

    return () => {
      cancelled = true;
    };
  }, [albumId]);

  // =====================================================
  // MODAL KEYBOARD / BODY SCROLL
  // =====================================================

  useEffect(() => {
    if (!activeImage) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveImage(null);
      }
    };

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeImage]);

  // =====================================================
  // OPEN / CLOSE IMAGE
  // =====================================================

  const openImage = (image: GalleryImage) => {
    setActiveImage(image);
  };

  const closeImage = () => {
    setActiveImage(null);
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <main
      className={styles.page}
      dir={isArabic ? "rtl" : "ltr"}
    >
      {/* =====================================================
          PAGE HEADER
          ===================================================== */}

      <InnerPageHeader
        title={seasonTitle}
        homeLabel={t.home}
        variant="compact"
        breadcrumbs={[
          { label: t.home, href: "/" },
          {
            label: t.albums,
            href: "/media/photo-gallery",
          },
          {
            label: seasonTitle,
          },
        ]}
        backgroundImage="/images/gallery.webp"
      />
      

      {/* =====================================================
          GALLERY CONTENT
          ===================================================== */}

      <section className={styles.gallerySection}>
        <div className={styles.galleryContainer}>
          {/* ---------------------------------------------
              LOADING
              --------------------------------------------- */}

          {isLoading && (
            <div className={styles.sectionsWrapper}>
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  className={styles.categorySection}
                  key={index}
                >
                  <div className={styles.categoryHeading}>
                    <div className={styles.skeletonTitle} />
                    <div className={styles.headingLine} />
                  </div>

                  <div
                    className={`${styles.imageGrid} ${
                      index === 3
                        ? styles.candidatesGrid
                        : styles.categoryGrid
                    }`}
                  >
                    {Array.from({
                      length: index === 3 ? 5 : 3,
                    }).map((_, imageIndex) => (
                      <div
                        className={styles.imageSkeleton}
                        key={imageIndex}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ---------------------------------------------
              ERROR
              --------------------------------------------- */}

          {!isLoading && error && (
            <div className={styles.emptyState}>
              <span className={styles.emptyEyebrow}>
                PHOTO ARCHIVE
              </span>

              <h2>
                {isArabic
                  ? "تعذر تحميل المعرض"
                  : "Unable to load the gallery"}
              </h2>

              <p>
                {isArabic
                  ? "حدث خطأ أثناء تحميل الصور. حاول مرة أخرى."
                  : "Something went wrong while loading the photos. Please try again."}
              </p>

              <Link
                href="/media/photo-gallery"
                className={styles.backButton}
              >
                {isArabic
                  ? "العودة إلى الألبومات"
                  : "BACK TO PHOTO ALBUMS"}
              </Link>
            </div>
          )}

          {/* ---------------------------------------------
              GALLERY SECTIONS
              --------------------------------------------- */}

          {!isLoading && !error && (
            <div className={styles.sectionsWrapper}>
              {sections.map((section, index) => (
                <section
                  className={styles.categorySection}
                  key={section.id}
                >
                  <div className={styles.categoryHeading}>
                    <div className={styles.categoryHeadingContent}>
                      <span className={styles.categoryNumber}>
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <h2>{section.name}</h2>
                    </div>

                    <span className={styles.headingLine} />

                    <span className={styles.imageCount}>
                      {String(section.images.length).padStart(
                        2,
                        "0",
                      )}
                    </span>
                  </div>

                  {section.images.length > 0 ? (
                    <div
                      className={`${styles.imageGrid} ${
                        section.id === 41
                          ? styles.candidatesGrid
                          : styles.categoryGrid
                      }`}
                    >
                      {section.images.map((image, imageIndex) => (
                        <button
                          type="button"
                          key={image.id}
                          className={styles.galleryImageButton}
                          onClick={() => openImage(image)}
                          aria-label={
                            isArabic
                              ? `عرض الصورة رقم ${imageIndex + 1}`
                              : `View image ${imageIndex + 1}`
                          }
                        >
                          <div className={styles.galleryImage}>
                            <Image
                              src={image.url}
                              alt={`${seasonTitle} - ${
                                section.name
                              } - ${imageIndex + 1}`}
                              fill
                              sizes={
                                section.id === 41
                                  ? "(max-width: 640px) 90vw, (max-width: 1050px) 30vw, 20vw"
                                  : "(max-width: 640px) 90vw, (max-width: 1050px) 45vw, 33vw"
                              }
                            />

                            <span
                              className={styles.imageOverlay}
                            />

                            {image.name && (
                              <span className={styles.imageNameBadge}>
                                <span className={styles.imageNameText}>
                                  {image.name}
                                </span>
                              </span>
                            )}

                            <span className={styles.zoomIcon}>
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                              >
                                <path
                                  d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                />
                                <path
                                  d="m17 17 4 4M11 7v8M7 11h8"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                />
                              </svg>
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className={styles.noPhotos}>
                      {isArabic
                        ? "لا توجد صور متاحة في هذا القسم حاليًا."
                        : "No photos are available in this section yet."}
                    </p>
                  )}
                </section>
              ))}

              {!sections.length && (
                <div className={styles.emptyState}>
                  <h2>
                    {isArabic
                      ? "لا توجد أقسام متاحة"
                      : "No gallery sections available"}
                  </h2>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================
          IMAGE POPUP
          ===================================================== */}

      {activeImage && (
        <div
          className={styles.modalBackdrop}
          onClick={closeImage}
          role="presentation"
        >
          <div
            className={styles.modalContent}
            role="dialog"
            aria-modal="true"
            aria-label={
              isArabic ? "عرض الصورة" : "Image preview"
            }
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className={styles.modalClose}
              onClick={closeImage}
              aria-label={isArabic ? "إغلاق" : "Close"}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="m6 6 12 12M18 6 6 18"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <div className={styles.modalImageFrame}>
              <Image
                src={activeImage.url}
                alt={activeImage.name || activeImage.category || seasonTitle}
                fill
                sizes="(max-width: 768px) 94vw, 1200px"
                priority
                className={styles.modalImage}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
