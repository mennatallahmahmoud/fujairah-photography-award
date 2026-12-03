
"use client";

import Image from "next/image";
import { Quote } from "lucide-react";
import { useEffect, useState } from "react";

import styles from "../About.module.css";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import {
  getExecutiveDirectorMessage,
  type ExecutiveDirectorData,
} from "@/services/site/executiveDirector";

export default function ExecutiveDirectorMessagePage() {
  const { locale } = useLanguage();

  const messages = locale === "ar" ? arMessages : enMessages;
  const directorT = messages.executiveDirectorMessage;

  const [executiveDirectorData, setExecutiveDirectorData] =
    useState<ExecutiveDirectorData | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadExecutiveDirectorMessage() {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await getExecutiveDirectorMessage(locale);

        if (!isMounted) return;

        setExecutiveDirectorData(data);
      } catch (err) {
        if (!isMounted) return;

        console.error(
          "Failed to load Executive Director Message:",
          err,
        );

        setError(directorT.error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadExecutiveDirectorMessage();

    return () => {
      isMounted = false;
    };
  }, [locale, directorT.error]);

  const executiveDirectorShort =
    executiveDirectorData?.short
      ?.split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean) ?? [];

  const executiveDirectorName =
    executiveDirectorShort[0] ?? "";

  const executiveDirectorPosition =
    executiveDirectorShort.slice(1);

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
            <h1>{directorT.title}</h1>
          )}
        </div>
      </section>

      {/* EXECUTIVE DIRECTOR MESSAGE */}

      <section className={styles["message-section"]}>
        <div className={styles["message-container"]}>
          <div className={styles["message-container__pattern"]} />

          {/* MESSAGE CONTENT */}

          <div className={styles["message-content"]}>
            <Quote
              className={styles["message-content__quote-icon"]}
              size={42}
              strokeWidth={1}
            />

            <div className={styles["message-content__label"]}>
              {directorT.messageLabel}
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
                  __html: executiveDirectorData?.details ?? "",
                }}
              />
            )}
          </div>

          {/* PORTRAIT */}

          <div className={styles["message-portrait"]}>
            <div className={styles["message-portrait__frame"]}>
              {isLoading ? (
                <div
                  className={`${styles["about-skeleton"]} ${styles["about-skeleton--image"]}`}
                />
              ) : executiveDirectorData?.image ? (
                <Image
                  src={executiveDirectorData.image}
                  alt={executiveDirectorName}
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
                    {directorT.ceo}
                  </span>

                  <h2>{executiveDirectorName}</h2>

                  {executiveDirectorPosition.map((position, index) => (
                    <p key={index}>{position}</p>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
