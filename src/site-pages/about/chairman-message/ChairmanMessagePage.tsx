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
  getChairmanMessage,
  type ChairmanData,
} from "@/services/chairman";

export default function ChairmanMessagePage() {
  const { locale } = useLanguage();

  const messages =
    locale === "ar" ? arMessages : enMessages;

  const t = messages.chairmanMessage;

  const [chairmanData, setChairmanData] =
    useState<ChairmanData | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadChairmanMessage() {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await getChairmanMessage(locale);

        if (!isMounted) {
          return;
        }

        setChairmanData(data);
      } catch (err) {
        if (!isMounted) {
          return;
        }

        console.error(
          "Failed to load Chairman Message:",
          err,
        );

        setError(t.error);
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
  }, [locale, t.error]);

  const chairmanShort =
    chairmanData?.short
      ?.split(/\r?\n/)
      .filter(Boolean) ?? [];

  const chairmanName =
    chairmanShort[0] ?? "";

  const chairmanPosition =
    chairmanShort[1] ?? "";

  return (
    <main className="about-page message-page">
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
            <h1>{chairmanData?.title ?? ""}</h1>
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
              PORTRAIT
              ================================================= */}

          <div className="message-portrait">
            <div className="message-portrait__frame">
              {isLoading ? (
                <div className="about-skeleton about-skeleton--image" />
              ) : chairmanData?.image ? (
                <Image
                  src={chairmanData.image}
                  alt={chairmanName}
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
                    {t.chairman}
                  </span>

                  <h2>{chairmanName}</h2>

                  <p>{chairmanPosition}</p>
                </>
              )}
            </div>
          </div>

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
                : chairmanData?.title ?? t.messageLabel}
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
                    chairmanData?.details ?? "",
                }}
              />
            )}

            {!isLoading && !error && (
              <div className="message-content__signature">
                <span>
                  — {chairmanName}
                </span>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}