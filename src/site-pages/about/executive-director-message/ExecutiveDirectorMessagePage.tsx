"use client";

import Image from "next/image";
import { Quote } from "lucide-react";
import { useEffect, useState } from "react";

import "../About.css";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import { imagePath } from "@/services/imagePath";

import {
  getExecutiveDirectorMessage,
  type ExecutiveDirectorData,
} from "@/services/executiveDirector";

export default function ExecutiveDirectorMessagePage() {
  const { locale } = useLanguage();

  const messages =
    locale === "ar" ? arMessages : enMessages;

  const t = messages.executiveDirectorMessage;

  const [executiveDirectorData, setExecutiveDirectorData] =
    useState<ExecutiveDirectorData | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadExecutiveDirectorMessage() {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await getExecutiveDirectorMessage(locale);

        if (!isMounted) {
          return;
        }

        setExecutiveDirectorData(data);
      } catch (err) {
        if (!isMounted) {
          return;
        }

        console.error(
          "Failed to load Executive Director Message:",
          err,
        );

        setError(t.error);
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
  }, [locale, t.error]);

  const executiveDirectorShort =
    executiveDirectorData?.short
      ?.split(/\r?\n/)
      .filter(Boolean) ?? [];

  const executiveDirectorName =
    executiveDirectorShort[0] ?? "";

  const executiveDirectorPosition =
    executiveDirectorShort
      .slice(1)
      .join(" ");

  return (
    <main className="about-page message-page message-page--reverse">
      {/* =================================================
          PAGE HEADER
          ================================================= */}

      <section className="about-page__header message-page__header">
        <div className="about-page__header-inner">
          <div className="about-page__header-eyebrow">
            <span className="about-page__header-eyebrow-line" />

            <span>{t.eyebrow}</span>
          </div>

          {isLoading ? (
            <div className="about-skeleton about-skeleton--tab" />
          ) : (
            <h1>
              {executiveDirectorData?.title ?? ""}
            </h1>
          )}
        </div>
      </section>

      {/* =================================================
          MESSAGE
          ================================================= */}

      <section className="message-section">
        <div className="message-container">
          <div className="message-container__pattern" />

          {/* =================================================
              MESSAGE CONTENT
              ================================================= */}

          <div className="message-content">
            <Quote
              className="message-content__quote-icon"
              size={42}
              strokeWidth={1}
            />

            <div className="message-content__label">
              {isLoading
                ? t.messageLabel
                : executiveDirectorData?.title ?? ""}
            </div>

            <div className="message-content__line" />

            {isLoading ? (
              <div className="about-skeleton-content">
                <span className="about-skeleton about-skeleton--line about-skeleton--line-long" />

                <span className="about-skeleton about-skeleton--line about-skeleton--line-medium" />

                <span className="about-skeleton about-skeleton--line about-skeleton--line-long" />

                <span className="about-skeleton about-skeleton--line about-skeleton--line-short" />
              </div>
            ) : error ? (
              <p className="message-content__text">
                {error}
              </p>
            ) : (
              <div
                className="message-content__text"
                dangerouslySetInnerHTML={{
                  __html:
                    executiveDirectorData?.details ?? "",
                }}
              />
            )}

            {!isLoading && !error && (
              <div className="message-content__signature">
                <span>
                  — {executiveDirectorName}
                </span>
              </div>
            )}
          </div>

          {/* =================================================
              PORTRAIT
              ================================================= */}

          <div className="message-portrait">
            <div className="message-portrait__frame">
              {isLoading ? (
                <div className="about-skeleton about-skeleton--image" />
              ) : executiveDirectorData?.image ? (
                <Image
                  src={executiveDirectorData.image}
                  alt={executiveDirectorName}
                  fill
                  priority
                  className="message-portrait__image"
                />
              ) : null}
            </div>

            <div className="message-portrait__meta">
              {isLoading ? (
                <div className="about-skeleton-content">
                  <span className="about-skeleton about-skeleton--line about-skeleton--line-medium" />

                  <span className="about-skeleton about-skeleton--line about-skeleton--line-long" />

                  <span className="about-skeleton about-skeleton--line about-skeleton--line-short" />
                </div>
              ) : (
                <>
                  <span className="message-portrait__eyebrow">
                    {t.ceo}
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