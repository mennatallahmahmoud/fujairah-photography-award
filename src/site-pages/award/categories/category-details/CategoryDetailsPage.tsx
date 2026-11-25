
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { useRouter } from "next/navigation";
import {
  getCategories,
  type AwardCategory,
} from "@/services/site/categories";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import styles from "./CategoryDetailsPage.module.css";

type Props = {
  categoryId: string;
};

export default function CategoryDetailsPage({ categoryId }: Props) {
  const { locale } = useLanguage();

  const messages = locale === "ar" ? arMessages : enMessages;
  const t = messages.categoryDetails;
  const isArabic = locale === "ar";

  const router = useRouter();

  const handleApplyNow = () => {
    const accessToken = sessionStorage.getItem("fpa_access_token");

    router.push(accessToken ? "/dashboard/" : "/login/");
  };

  const [category, setCategory] = useState<AwardCategory | null>(null);
  const [categoryIndex, setCategoryIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    async function fetchCategory() {
      setIsLoading(true);
      setError(false);
      setCategory(null);
      setCategoryIndex(-1);

      if (!categoryId || !/^\d+$/.test(categoryId)) {
        setIsLoading(false);
        return;
      }

      try {
        const categories = await getCategories(
          locale,
          controller.signal,
        );

        if (!isMounted) return;

        const selectedIndex = categories.findIndex(
          (item) => item.id === Number(categoryId),
        );

        setCategoryIndex(selectedIndex);
        setCategory(
          selectedIndex !== -1 ? categories[selectedIndex] : null,
        );
      } catch (err) {
        if (
          err instanceof Error &&
          err.name === "AbortError"
        ) {
          return;
        }

        console.error("Failed to load category details:", err);

        if (isMounted) {
          setError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchCategory();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [categoryId, locale, retryKey]);

  const retry = () => {
    setRetryKey((current) => current + 1);
  };

  const prizes = category?.prizes?.slice(0, 3) ?? [];

  return (
    <main className={styles.page} dir={isArabic ? "rtl" : "ltr"}>
      {/* PAGE HEADER */}
      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            {/* <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{t.eyebrow}</span>
            </div> */}

            <h1>{t.pageTitle}</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">{t.home}</Link>
              <span>/</span>
              <Link href="/award/categories/">
                {t.categories}
              </Link>
              <span>/</span>
              <span>{t.pageTitle}</span>
            </div>
          </div>
        </div>
      </section>

      {/* LOADING */}
      {isLoading ? (
        <section className={styles.contentSection}>
          <div className={styles.contentInner}>
            <div className={styles.detailsGrid} aria-busy="true">
              <div className={styles.imageSkeleton} />

              <div className={styles.info}>
                <span className={styles.skeletonLine} />
                <span className={`${styles.skeletonLine} ${styles.shortLine}`} />
                <span className={`${styles.skeletonLine} ${styles.titleLine}`} />

                <div className={styles.prizes}>
                  <div className={styles.prizesHeading}>
                    <span>{t.prizes}</span>
                    <span>{t.prizeAmount}</span>
                  </div>

                  {Array.from({ length: 3 }).map((_, index) => (
                    <div className={styles.prize} key={index}>
                      <span className={styles.skeletonLine} />
                      <span className={styles.skeletonLine} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className={styles.descriptionSkeleton}>
              <span className={styles.skeletonLine} />
              <span className={styles.skeletonLine} />
              <span className={styles.skeletonLine} />
            </div>
          </div>
        </section>
      ) : error ? (
        /* ERROR */
        <section className={styles.messageSection}>
          <div className={styles.messageContent} role="alert">
            <h2>{t.errorTitle}</h2>
            <p>{t.errorMessage}</p>

            <button type="button" onClick={retry}>
              {t.retry}
            </button>
          </div>
        </section>
      ) : !category ? (
        /* NOT FOUND */
        <section className={styles.messageSection}>
          <div className={styles.messageContent} role="status">
            <h2>{t.notFoundTitle}</h2>
            <p>{t.notFoundMessage}</p>

            <Link
              href="/award/categories/"
              className={styles.backLink}
            >
              {t.backToCategories}
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
      ) : (
        /* CATEGORY DETAILS */
        <section className={styles.contentSection}>
          <div className={styles.contentInner}>
            <div className={styles.detailsGrid}>
              {/* CATEGORY IMAGE */}
              <div className={styles.featureImage}>
                {category.image ? (
                  <Image
                    src={category.image}
                    alt={category.title}
                    fill
                    priority
                    sizes="(max-width: 767px) 100vw, 50vw"
                  />
                ) : (
                  <div className={styles.imageUnavailable}>
                    {t.imageUnavailable}
                  </div>
                )}
              </div>

              {/* CATEGORY INFO */}
              <div className={styles.info}>
                <div className={styles.categoryMeta}>
                  {category.season && (
                    <span>{category.season}</span>
                  )}

                  {category.season && category.type && (
                    <span className={styles.metaDivider} />
                  )}

                  {category.type && (
                    <span className={styles.categoryType}>
                      <span aria-hidden="true">✦</span>
                      {category.type}
                    </span>
                  )}
                </div>

                <h2 className={styles.categoryTitle}>
                  {category.title}
                </h2>

                {/* PRIZES */}
                <div className={styles.prizes}>
                  <div className={styles.prizesHeading}>
                    <span>{t.prizes}</span>
                    <span>{t.prizeAmount}</span>
                  </div>

                  {prizes.length > 0 ? (
                    prizes.map((prize, index) => (
                      <div
                        className={styles.prize}
                        key={`${category.id}-${prize.place}-${index}`}
                      >
                        <span className={styles.prizePlace}>
                          {prize.place}
                        </span>

                        <span className={styles.prizeAmount}>
                          {prize.amount}
                          <span className={styles.prizeCurrency}>
                            {categoryIndex === 2 ? t.currencies.usd : t.currencies.aed}
                          </span>
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className={styles.noPrizes}>
                      {t.noPrizes}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* DESCRIPTION */}
            <section className={styles.descriptionSection}>
              <div className={styles.descriptionHeading}>
                <h2>{t.descriptionTitle}</h2>
              </div>

              {category.description ? (
                <div
                  className={styles.descriptionContent}
                  dangerouslySetInnerHTML={{
                    __html: category.description,
                  }}
                />
              ) : (
                <p className={styles.noDescription}>
                  {t.noDescription}
                </p>
              )}
            </section>

            {/* APPLY NOW */}
            <div className={styles.applyAction}>
              <button
                type="button"
                className={styles.mainButton}
                onClick={handleApplyNow}
              >
                <span className={styles.topKey} />
                <span className={styles.buttonText}>
                  {t.applyNow}
                </span>
                <span className={styles.bottomKey1} />
                <span className={styles.bottomKey2} />
              </button>
            </div>

            {/* BACK LINK */}
            <div className={styles.footer}>
              <Link
                href="/award/categories/"
                className={styles.backLink}
              >
                <span aria-hidden="true">←</span>
                {t.backToCategories}
              </Link>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
