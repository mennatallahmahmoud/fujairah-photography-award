
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Aperture } from "lucide-react";

import styles from "../About.module.css";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import {
  getAboutSection,
  getWhoWeAre,
  type AboutData,
  type AboutSection,
} from "@/services/site/about";

type AboutItem = {
  id: AboutSection;
  title: string;
  image: string;
  text: string;
};

const sectionIds: AboutSection[] = [
  "WhoWeAre",
  "Vision",
  "Mission",
  "Objective",
];

export default function AboutPage() {
  const { locale } = useLanguage();

  const messages =
    locale === "ar" ? arMessages : enMessages;

  const t = messages.about;

  const [aboutData, setAboutData] = useState<
    Record<AboutSection, AboutData | null>
  >({
    WhoWeAre: null,
    Vision: null,
    Mission: null,
    Objective: null,
  });

  const [activeId, setActiveId] =
    useState<AboutSection>("WhoWeAre");

  const [isLoading, setIsLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadAboutData() {
      try {
        setIsLoading(true);
        setError(null);

        const [whoWeAre, vision, mission, objective] =
          await Promise.all([
            getWhoWeAre(locale),
            getAboutSection("Vision", locale),
            getAboutSection("Mission", locale),
            getAboutSection("Objective", locale),
          ]);

        if (!isMounted) {
          return;
        }

        const nextData: Record<
          AboutSection,
          AboutData | null
        > = {
          WhoWeAre: whoWeAre,
          Vision: vision,
          Mission: mission,
          Objective: objective,
        };

        setAboutData(nextData);
      } catch (err) {
        if (!isMounted) {
          return;
        }

        console.error(
          "Failed to load About data:",
          err,
        );

        setError(t.error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadAboutData();

    return () => {
      isMounted = false;
    };
  }, [locale, t.error]);

  const activeData = aboutData[activeId];

  const aboutItems: AboutItem[] = sectionIds.map(
    (section) => ({
      id: section,
      title: aboutData[section]?.title ?? "",
      image: aboutData[section]?.image ?? "",
      text: aboutData[section]?.details ?? "",
    }),
  );

  return (
    <main className={styles["about-page"]}>
      {/* =================================================
          PAGE HEADER
          ================================================= */}

      <section className={styles["about-page__header"]}>
        <div className={styles["about-page__header-inner"]}>
          {/* <div className={styles["about-page__header-eyebrow"]}>
            <span className={styles["about-page__header-eyebrow-line"]} />

            <span>{t.eyebrow}</span>
          </div> */}

          <h1>{t.title}</h1>
        </div>
      </section>

      {/* =================================================
          ABOUT INTERACTIVE SECTION
          ================================================= */}

      <section className={styles["about-section"]}>
        <div className={styles["about-container"]}>
          {/* Background Pattern */}
          <div className={styles["about-container__pattern"]} />

          {/* =================================================
              LEFT SIDE
              ================================================= */}

          <div className={styles["about-tabs"]}>
            <div className={styles["about-tabs__items"]}>
              {aboutItems.map((item) => {
                const isActive =
                  item.id === activeId;

                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`${styles["about-tab"]} ${
                      isActive
                        ? styles["about-tab--active"]
                        : ""
                    }`}
                    onClick={() =>
                      setActiveId(item.id)
                    }
                  >
                    <span
                      className={styles["about-tab__mark"]}
                      aria-hidden="true"
                    >
                      <Aperture
                        size={34}
                        strokeWidth={1}
                      />
                    </span>

                    <span className={styles["about-tab__title"]}>
                      {isLoading ? (
                        <span
                          className={`${styles["about-skeleton"]} ${styles["about-skeleton--tab"]}`}
                        />
                      ) : (
                        item.title
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* =================================================
              RIGHT SIDE
              ================================================= */}

          <div
            className={styles["about-display"]}
            key={activeId}
          >
            {/* IMAGE */}
            <div className={styles["about-display__image"]}>
              {isLoading ? (
                <div
                  className={`${styles["about-skeleton"]} ${styles["about-skeleton--image"]}`}
                />
              ) : activeData?.image ? (
                <Image
                  src={activeData.image}
                  alt={activeData.title}
                  fill
                  priority
                  className={styles["about-display__image-element"]}
                />
              ) : null}
            </div>

            {/* CONTENT */}
            <div className={styles["about-display__content"]}>
              {isLoading ? (
                <div className={styles["about-skeleton-content"]}>
                  <span
                    className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-long"]}`}
                  />

                  <span
                    className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-medium"]}`}
                  />

                  <span
                    className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-long"]}`}
                  />

                  <span
                    className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-short"]}`}
                  />
                </div>
              ) : error ? (
                <p>{error}</p>
              ) : (
                <div
                  dangerouslySetInnerHTML={{
                    __html:
                      activeData?.details ?? "",
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
