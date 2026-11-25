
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

import {
  getExecutiveDirectorMessage,
  type ExecutiveDirectorData,
} from "@/services/site/executiveDirector";

export default function LeadershipPage() {
  const { locale } = useLanguage();

  const messages =
    locale === "ar" ? arMessages : enMessages;

  const chairmanT = messages.chairmanMessage;
  const directorT = messages.executiveDirectorMessage;

  const [chairmanData, setChairmanData] =
    useState<ChairmanData | null>(null);

  const [executiveDirectorData, setExecutiveDirectorData] =
    useState<ExecutiveDirectorData | null>(null);

  const [chairmanLoading, setChairmanLoading] =
    useState(true);

  const [directorLoading, setDirectorLoading] =
    useState(true);

  const [chairmanError, setChairmanError] =
    useState<string | null>(null);

  const [directorError, setDirectorError] =
    useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadChairmanMessage() {
      try {
        setChairmanLoading(true);
        setChairmanError(null);

        const data = await getChairmanMessage(locale);

        if (!isMounted) return;

        setChairmanData(data);
      } catch (err) {
        if (!isMounted) return;

        console.error("Failed to load Chairman Message:", err);
        setChairmanError(chairmanT.error);
      } finally {
        if (isMounted) {
          setChairmanLoading(false);
        }
      }
    }

    async function loadExecutiveDirectorMessage() {
      try {
        setDirectorLoading(true);
        setDirectorError(null);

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

        setDirectorError(directorT.error);
      } finally {
        if (isMounted) {
          setDirectorLoading(false);
        }
      }
    }

    loadChairmanMessage();
    loadExecutiveDirectorMessage();

    return () => {
      isMounted = false;
    };
  }, [locale, chairmanT.error, directorT.error]);

  const chairmanShort =
    chairmanData?.short
      ?.split(/\r?\n/)
      .filter(Boolean) ?? [];

  const chairmanName = chairmanShort[0] ?? "";
  const chairmanPosition = chairmanShort[1] ?? "";

  const executiveDirectorShort =
    executiveDirectorData?.short
      ?.split(/\r?\n/)
      .filter(Boolean) ?? [];

  const executiveDirectorName =
    executiveDirectorShort[0] ?? "";

  const executiveDirectorPosition =
    executiveDirectorShort.slice(1).join(" ");

  return (
    <main className={`${styles["about-page"]} ${styles["message-page"]}`}>

      {/* =================================================
          CHAIRMAN MESSAGE HEADER
          ================================================= */}

      <section className={`${styles["about-page__header"]} ${styles["message-page__header"]}`}>
        <div className={styles["about-page__header-inner"]}>
          {chairmanLoading ? (
            <div className={`${styles["about-skeleton"]} ${styles["about-skeleton--tab"]}`} />
          ) : (
            <h1>{chairmanData?.title ?? ""}</h1>
          )}
        </div>
      </section>

      {/* =================================================
          CHAIRMAN MESSAGE
          ================================================= */}

      <section className={`${styles["message-section"]} ${styles["chairman-message"]}`}>
        <div className={styles["message-container"]}>
          <div className={styles["message-container__pattern"]} />

          {/* PORTRAIT */}

          <div className={styles["message-portrait"]}>
            <div className={styles["message-portrait__frame"]}>
              {chairmanLoading ? (
                <div className={`${styles["about-skeleton"]} ${styles["about-skeleton--image"]}`} />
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
              {chairmanLoading ? (
                <div className={styles["about-skeleton-content"]}>
                  <span className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-medium"]}`} />
                  <span className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-long"]}`} />
                  <span className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-short"]}`} />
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
              {chairmanLoading
                ? chairmanT.messageLabel
                : chairmanData?.title ?? chairmanT.messageLabel}
            </div>

            <div className={styles["message-content__line"]} />

            {chairmanLoading ? (
              <div className={styles["about-skeleton-content"]}>
                <span className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-long"]}`} />
                <span className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-medium"]}`} />
                <span className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-long"]}`} />
                <span className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-short"]}`} />
              </div>
            ) : chairmanError ? (
              <p className={styles["message-content__text"]}>
                {chairmanError}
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

      {/* =================================================
          EXECUTIVE DIRECTOR HEADER
          ================================================= */}

      <section className={`${styles["about-page__header"]} ${styles["message-page__header"]}`}>
        <div className={styles["about-page__header-inner"]}>
          {directorLoading ? (
            <div className={`${styles["about-skeleton"]} ${styles["about-skeleton--tab"]}`} />
          ) : (
            <h1>{executiveDirectorData?.title ?? ""}</h1>
          )}
        </div>
      </section>

      {/* =================================================
          EXECUTIVE DIRECTOR MESSAGE
          ================================================= */}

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
              {directorLoading
                ? directorT.messageLabel
                : executiveDirectorData?.title ?? ""}
            </div>

            <div className={styles["message-content__line"]} />

            {directorLoading ? (
              <div className={styles["about-skeleton-content"]}>
                <span className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-long"]}`} />
                <span className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-medium"]}`} />
                <span className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-long"]}`} />
                <span className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-short"]}`} />
              </div>
            ) : directorError ? (
              <p className={styles["message-content__text"]}>
                {directorError}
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
              {directorLoading ? (
                <div className={`${styles["about-skeleton"]} ${styles["about-skeleton--image"]}`} />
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
              {directorLoading ? (
                <div className={styles["about-skeleton-content"]}>
                  <span className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-medium"]}`} />
                  <span className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-long"]}`} />
                  <span className={`${styles["about-skeleton"]} ${styles["about-skeleton--line"]} ${styles["about-skeleton--line-short"]}`} />
                </div>
              ) : (
                <>
                  <span className={styles["message-portrait__eyebrow"]}>
                    {directorT.ceo}
                  </span>

                  <h2>{executiveDirectorName}</h2>

                  <p>{executiveDirectorPosition}</p>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}
