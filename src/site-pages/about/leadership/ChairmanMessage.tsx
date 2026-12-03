
"use client";

import Image from "next/image";
import { Quote } from "lucide-react";
import { useEffect, useState } from "react";

import styles from "../About.module.css";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import {
  getChairmanMessage,
  type ChairmanData,
} from "@/services/site/chairman";

export default function ChairmanMessagePage() {
  const { locale } = useLanguage();

  const messages = locale === "ar" ? arMessages : enMessages;
  const chairmanT = messages.chairmanMessage;

  const [chairmanData, setChairmanData] =
    useState<ChairmanData | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadChairmanMessage() {
      try {
        setIsLoading(true);
        setError(null);

        const data = await getChairmanMessage(locale);

        if (!isMounted) return;

        setChairmanData(data);
      } catch (err) {
        if (!isMounted) return;

        console.error("Failed to load Chairman Message:", err);
        setError(chairmanT.error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadChairmanMessage();

    return () => {
      isMounted = false;
    };
  }, [locale, chairmanT.error]);

  const chairmanShort =
    chairmanData?.short
      ?.split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean) ?? [];

  const chairmanName = chairmanShort[0] ?? "";
  const chairmanPosition = chairmanShort[1] ?? "";

  return (
    <main
      className={`${styles["about-page"]} ${styles["message-page"]}`}
    >
      {/* PAGE HEADER */}

      <section
        className={`${styles["about-page__header"]} ${styles["message-page__header"]}`}
      >
        <div className={styles["about-page__header-inner"]}>
          {isLoading ? (
            <div
              className={`${styles["about-skeleton"]} ${styles["about-skeleton--tab"]}`}
            />
          ) : (
            <h1>{chairmanT.title}</h1>
          )}
        </div>
      </section>

      {/* CHAIRMAN MESSAGE */}

      <section
        className={`${styles["message-section"]}`}
      >
        <div className={styles["message-container"]}>
          <div className={styles["message-container__pattern"]} />

          {/* PORTRAIT */}

          <div className={styles["message-portrait"]}>
            <div className={styles["message-portrait__frame"]}>
              {isLoading ? (
                <div
                  className={`${styles["about-skeleton"]} ${styles["about-skeleton--image"]}`}
                />
              ) : chairmanData?.image ? (
                <Image
                  src={chairmanData.image}
                  alt={chairmanName}
                  fill
                  priority
                  className={styles["message-portrait__image"]}
                />
              ) : null}
            </div>

            <div className={styles["message-portrait__meta"]}>
              {isLoading ? (
                <div className={styles["about-skeleton-content"]}>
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
              ) : (
                <>
                  <span className={styles["message-portrait__eyebrow"]}>
                    {chairmanT.chairman}
                  </span>

                  <h2>{chairmanName}</h2>

                  <p>{chairmanPosition}</p>
                </>
              )}
            </div>
          </div>

          {/* MESSAGE CONTENT */}

          <div className={styles["message-content"]}>
            <Quote
              className={styles["message-content__quote-icon"]}
              size={42}
              strokeWidth={1}
            />

            <div className={styles["message-content__label"]}>
              {chairmanT.messageLabel}
            </div>

            <div className={styles["message-content__line"]} />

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
              <p className={styles["message-content__text"]}>
                {error}
              </p>
            ) : (
              <div
                className={styles["message-content__text"]}
                dangerouslySetInnerHTML={{
                  __html: chairmanData?.details ?? "",
                }}
              />
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
