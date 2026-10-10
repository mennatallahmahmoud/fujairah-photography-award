
"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import styles from "./AwardCategoriesPage.module.css";

type Prize = {
  place: string;
  amount: string;
};

type Category = {
  id: number;
  season: string;
  type: string;
  title: string;
  description: string;
  image: string;
  prizes: Prize[];
};

const categories: Category[] = [
  {
    id: 1,
    season: "SEASON 07",
    type: "MAIN CATEGORY",
    title: "Fujairah: City of East & Light",
    description:
      "Its natural beauty, cultural heritage, modern advancements, and deep-rooted traditions make Fujairah a bright and inspiring destination in the region.",
    image: "/Menna/fujairah-photography-award/images/1717513736.jpg",
    prizes: [
      { place: "1st Prize", amount: "AED 30,000" },
      { place: "2nd Prize", amount: "AED 20,000" },
      { place: "3rd Prize", amount: "AED 15,000" },
    ],
  },
  {
    id: 2,
    season: "SEASON 07",
    type: "MAIN CATEGORY",
    title: "Fujairah: City of East & Light",
    description:
      "Its natural beauty, cultural heritage, modern advancements, and deep-rooted traditions make Fujairah a bright and inspiring destination in the region.",
    image: "/Menna/fujairah-photography-award/images/1715348939.jpg",
    prizes: [
      { place: "1st Prize", amount: "AED 30,000" },
      { place: "2nd Prize", amount: "AED 20,000" },
      { place: "3rd Prize", amount: "AED 15,000" },
    ],
  },
  {
    id: 3,
    season: "SEASON 07",
    type: "MAIN CATEGORY",
    title: "Fujairah: City of East & Light",
    description:
      "Its natural beauty, cultural heritage, modern advancements, and deep-rooted traditions make Fujairah a bright and inspiring destination in the region.",
    image: "/Menna/fujairah-photography-award/images/1715349048.jpg",
    prizes: [
      { place: "1st Prize", amount: "AED 30,000" },
      { place: "2nd Prize", amount: "AED 20,000" },
      { place: "3rd Prize", amount: "AED 15,000" },
    ],
  },
];

export default function AwardCategoriesPage() {
  const { locale } = useLanguage();

  const t =
    locale === "ar"
      ? arMessages.awardCategories
      : enMessages.awardCategories;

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

      {/* INTRO */}
      <section className={styles.intro}>
        <div className={styles.introInner}>
          <div className={styles.sectionHeading}>
            <span>{t.eyebrow}</span>
            <h2>{t.sectionTitle}</h2>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className={styles.categoriesSection}>
        <div className={styles.categoriesInner}>
          <div className={styles.categoriesGrid}>
            {categories.map((category) => (
              <article
                key={category.id}
                className={styles.category}
              >
                {/* IMAGE */}
                <div className={styles.categoryImage}>
                  <Image
                    src={category.image}
                    alt={category.title}
                    fill
                    sizes="(max-width: 767px) 100vw, (max-width: 1100px) 33vw, 30vw"
                    priority={category.id === 1}
                  />
                </div>

                {/* CATEGORY INFO */}
                <div className={styles.categoryInfo}>
                  <div className={styles.categoryMeta}>
                    <span className={styles.season}>
                      {category.season}
                    </span>

                    <span className={styles.metaDivider} />

                    <span className={styles.categoryType}>
                      <span className={styles.star}>✦</span>
                      {category.type}
                    </span>
                  </div>

                  <div className={styles.categoryContent}>
                    <h3>{category.title}</h3>
                    <p>{category.description}</p>
                  </div>

                  {/* PRIZES */}
                  <div className={styles.prizes}>
                    <div className={styles.prizesHeading}>
                      <span>PRIZES</span>
                      <span>AED</span>
                    </div>

                    {category.prizes.map((prize) => (
                      <div
                        key={prize.place}
                        className={styles.prize}
                      >
                        <span className={styles.prizePlace}>
                          {prize.place}
                        </span>

                        <span className={styles.prizeAmount}>
                          {prize.amount.replace("AED ", "")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
