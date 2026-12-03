"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";

import styles from "./About2.module.css";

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

  const messages = locale === "ar" ? arMessages : enMessages;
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

        if (!isMounted) return;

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
        if (!isMounted) return;

        console.error("Failed to load About data:", err);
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

  const aboutItems: AboutItem[] = sectionIds.map((section) => ({
    id: section,
    title: aboutData[section]?.title ?? "",
    image: aboutData[section]?.image ?? "",
    text: aboutData[section]?.details ?? "",
  }));

  return (
    <main className={styles["about-page"]}>
      {/* PAGE HEADER */}
      <section className={styles["about-page__header"]}>
        <div className={styles["about-page__header-inner"]}>
          {/* <h1>{t.title}</h1> */}
        </div>
      </section>

      {/* ABOUT ACCORDION */}
      <section className={styles["about-section"]}>
        <div className={styles["about-container"]}>
          <div className={styles["about-container__pattern"]} />

          <div className={styles["about-accordion"]}>
            {aboutItems.map((item, index) => {
              const isActive = item.id === activeId;
              const activeData = aboutData[item.id];

              return (
                <article
                  key={item.id}
                  className={`${styles["about-accordion__item"]} ${
                    isActive
                      ? styles["about-accordion__item--active"]
                      : ""
                  }`}
                >
                  {/* ACCORDION TRIGGER */}
                  <button
                    type="button"
                    className={styles["about-accordion__trigger"]}
                    onClick={() => setActiveId(item.id)}
                    aria-expanded={isActive}
                    aria-controls={`about-panel-${item.id}`}
                  >
                    <span className={styles["about-accordion__heading"]}>

                      <span className={styles["about-accordion__title"]}>
                        {isLoading ? (
                          <span
                            className={`${styles["about-skeleton"]} ${styles["about-skeleton--accordion-title"]}`}
                          />
                        ) : (
                          item.title
                        )}
                      </span>
                    </span>

                    <span
                      className={styles["about-accordion__icon"]}
                      aria-hidden="true"
                    >
                      {isActive ? (
                        <Minus size={22} strokeWidth={1.5} />
                      ) : (
                        <Plus size={22} strokeWidth={1.5} />
                      )}
                    </span>
                  </button>

                  {/* ACCORDION PANEL */}
                  <div
                    id={`about-panel-${item.id}`}
                    className={styles["about-accordion__panel"]}
                    aria-hidden={!isActive}
                  >
                    <div className={styles["about-accordion__panel-inner"]}>
                      <div className={styles["about-accordion__media"]}>
                        {isLoading ? (
                          <div
                            className={`${styles["about-skeleton"]} ${styles["about-skeleton--accordion-image"]}`}
                          />
                        ) : activeData?.image ? (
                          <Image
                            src={activeData.image}
                            alt={activeData.title || item.title}
                            fill
                            priority={index === 0}
                            sizes="(max-width: 768px) 100vw, 40vw"
                            className={
                              styles["about-accordion__image"]
                            }
                          />
                        ) : (
                          <div
                            className={
                              styles["about-accordion__image-placeholder"]
                            }
                          />
                        )}
                      </div>

                      <div className={styles["about-accordion__content"]}>
                        {isLoading ? (
                          <div
                            className={
                              styles["about-skeleton-content"]
                            }
                          >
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
                          <p className={styles["about-accordion__error"]}>
                            {error}
                          </p>
                        ) : (
                          <div
                            className={
                              styles["about-accordion__description"]
                            }
                            dangerouslySetInnerHTML={{
                              __html: activeData?.details ?? "",
                            }}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}