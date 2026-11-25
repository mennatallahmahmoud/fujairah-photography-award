
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { getCategories, type AwardCategory } from "@/services/site/categories";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import styles from "./AwardCategoriesPage.module.css";

export default function AwardCategoriesPage() {
  const { locale } = useLanguage();

  const messages = locale === "ar" ? arMessages : enMessages;
  const t = messages.awardCategories;
  const isArabic = locale === "ar";

  const [categories, setCategories] = useState<AwardCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function fetchCategories() {
      setIsLoading(true);
      setError(false);

      try {
        const data = await getCategories(locale);

        if (isMounted) {
          setCategories(data);
        }
      } catch (err) {
        console.error("Failed to load categories:", err);

        if (isMounted) {
          setError(true);
          setCategories([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchCategories();

    return () => {
      isMounted = false;
    };
  }, [locale, retryKey]);

  const retry = () => {
    setRetryKey((current) => current + 1);
  };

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

            <h1>{t.title}</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">{t.home}</Link>
              <span>/</span>
              <span>{t.title}</span>
            </div>
          </div>
        </div>
      </section>

      {/* INTRO */}
      {/* <section className={styles.intro}>
        <div className={styles.introInner}>
          <div className={styles.sectionHeading}>
            <span>{t.eyebrow}</span>
            <h2>{t.sectionTitle}</h2>
          </div>
        </div>
      </section> */}

      {/* CATEGORIES */}
      <section className={styles.categoriesSection}>
        <div className={styles.categoriesInner}>
          {isLoading ? (
            <div
              className={styles.categoriesGrid}
              aria-label={
                isArabic ? "جارٍ تحميل التصنيفات" : "Loading categories"
              }
              aria-busy="true"
            >
              {Array.from({ length: 3 }).map((_, index) => (
                <article
                  key={`category-skeleton-${index}`}
                  className={`${styles.category} ${styles.categorySkeleton}`}
                  aria-hidden="true"
                >
                  <div className={styles.categoryImage}>
                    <span className={styles.skeletonBlock} />
                  </div>

                  <div className={styles.categoryInfo}>
                    <div className={styles.categoryMeta}>
                      <span
                        className={`${styles.skeletonBlock} ${styles.skeletonSeason}`}
                      />
                      <span className={styles.metaDivider} />
                      <span
                        className={`${styles.skeletonBlock} ${styles.skeletonType}`}
                      />
                    </div>

                    <div className={styles.categoryContent}>
                      <span
                        className={`${styles.skeletonBlock} ${styles.skeletonTitle}`}
                      />
                      <span
                        className={`${styles.skeletonBlock} ${styles.skeletonTitleShort}`}
                      />
                      <span
                        className={`${styles.skeletonBlock} ${styles.skeletonDescription}`}
                      />
                      <span
                        className={`${styles.skeletonBlock} ${styles.skeletonDescription}`}
                      />
                      <span
                        className={`${styles.skeletonBlock} ${styles.skeletonDescriptionShort}`}
                      />
                    </div>

                    <div className={styles.prizes}>
                      <div className={styles.prizesHeading}>
                        <span
                          className={`${styles.skeletonBlock} ${styles.skeletonPrizeHeading}`}
                        />
                        <span
                          className={`${styles.skeletonBlock} ${styles.skeletonPrizeHeading}`}
                        />
                      </div>

                      {Array.from({ length: 3 }).map((_, prizeIndex) => (
                        <div
                          key={`prize-skeleton-${prizeIndex}`}
                          className={styles.prize}
                        >
                          <span
                            className={`${styles.skeletonBlock} ${styles.skeletonPrizePlace}`}
                          />
                          <span
                            className={`${styles.skeletonBlock} ${styles.skeletonPrizeAmount}`}
                          />
                        </div>
                      ))}
                    </div>
                    
                  </div>
                </article>
              ))}
            </div>
          ) : error ? (
            <div className={styles.categoriesMessage} role="alert">
              <p>
                {isArabic
                  ? "تعذّر تحميل التصنيفات. يرجى المحاولة مرة أخرى."
                  : "Failed to load categories. Please try again."}
              </p>

              <button type="button" onClick={retry}>
                {isArabic ? "إعادة المحاولة" : "Try Again"}
              </button>
            </div>
          ) : categories.length === 0 ? (
            <div className={styles.categoriesMessage} role="status">
              <p>
                {isArabic
                  ? "لا توجد تصنيفات متاحة حاليًا."
                  : "No categories are currently available."}
              </p>
            </div>
          ) : (
            <div className={styles.categoriesGrid}>
              {categories.map((category, index) => (
                <article key={category.id} className={styles.category}>
                  {/* IMAGE */}
                  <Link
                    href={`/award/categories/details/?id=${category.id}`}
                    className={styles.categoryImage}
                    aria-label={category.title}
                  >
                    <div className={styles.categoryImage}>
                      {category.image ? (
                        <Image
                          src={category.image}
                          alt={category.title}
                          fill
                          sizes="(max-width: 767px) 100vw, (max-width: 1100px) 50vw, 33vw"
                          priority={index === 0}
                        />
                      ) : (
                        <div className={styles.categoryImageUnavailable}>
                          {isArabic
                            ? "صورة التصنيف غير متاحة"
                            : "Category image unavailable"}
                        </div>
                      )}
                    </div>
                  </Link>
                  {/* CATEGORY INFO */}
                  <div className={styles.categoryInfo}>
                    <div className={styles.categoryMeta}>
                      <span className={styles.season}>
                        {category.season}
                      </span>

                      <span className={styles.metaDivider} />

                      {t.axisBadges[index] && (
                        <span className={styles.axisBadge}>
                          {t.axisBadges[index]}
                        </span>
                      )}

                      <span className={styles.categoryType}>
                        <span className={styles.star}>✦</span>
                        {category.type}
                      </span>
                    </div>


                    <div className={styles.categoryContent}>
                      <Link
                        href={`/award/categories/details/?id=${category.id}`}
                        className={styles.categoryTitleLink}
                      >
                        <h3>
                          {category.title}
                        </h3>
                      </Link>
                        {/* {category.description ? (
                          <div
                            className={styles.categoryDescription}
                            dangerouslySetInnerHTML={{
                              __html: category.description,
                            }}
                          />
                        ) : (
                        <p>
                          {isArabic
                            ? "وصف التصنيف غير متاح."
                            : "Category description is unavailable."}
                        </p>
                      )} */}
                    </div>


                    {/* {index === 0 && (
                      <a
                        href="#"
                        className={styles.categoryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>{isArabic ? "الرابط" : "CATEGORY URL"}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )} */}

                    {/* PRIZES */}
                    <div className={styles.prizes}>
                      <div className={styles.prizesHeading}>
                        <span>{isArabic ? "الجوائز" : "PRIZES"}</span>
                        <span>{isArabic ? "قيمة الجائزة" : "AMOUNT"}</span>
                      </div>

                      {category.prizes.length > 0 ? (
                        category.prizes.map((prize, prizeIndex) => (
                          <div
                            key={`${category.id}-${prize.place}-${prizeIndex}`}
                            className={styles.prize}
                          >
                            <span className={styles.prizePlace}>
                              {prize.place}
                            </span>

                            <span className={styles.prizeAmount}>
                              {prize.amount}
                              <span className={styles.prizeCurrency}>
                                {index === 2 ? t.currencies.usd : t.currencies.aed}
                              </span>
                            </span>
                          </div>
                        ))
                      ) : (
                        <p>
                          {isArabic
                            ? "بيانات الجوائز غير متاحة."
                            : "Prize information is unavailable."}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/award/categories/details/?id=${category.id}`}
                      className={styles.detailsLink}
                    >
                      <span>{t.viewDetails}</span>
                      <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
