
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Aperture, Sparkles } from "lucide-react";

import { useLanguage } from "@/components/providers/LanguageProvider";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import {
  getAIAward,
  type AIAward,
} from "@/services/site/aiAward";

import InnerPageHeader from "@/components/shared/InnerPageHeader/InnerPageHeader";

import styles from "./AIAwardPage.module.css";

export default function AIAwardPage() {
  const { locale } = useLanguage();

  const isArabic = locale === "ar";

  const messages = isArabic ? arMessages : enMessages;
  const t = messages.aiAward;

  const [award, setAward] = useState<AIAward | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadAward() {
      try {
        setIsLoading(true);
        setHasError(false);

        const data = await getAIAward(locale);

        if (isMounted) {
          setAward(data);
        }
      } catch (error) {
        console.error("Failed to load AI Award:", error);

        if (isMounted) {
          setHasError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadAward();

    return () => {
      isMounted = false;
    };
  }, [locale]);

  return (
    <main
      className={styles.aiAwardPage}
      dir={isArabic ? "rtl" : "ltr"}
    >
      {/* PAGE HEADER */}
      <InnerPageHeader
        title={t.title}
        homeLabel={t.home}
        backgroundImage="/images/55.jpg"
      />

      {/* AI AWARD CONTENT */}
      <section className={styles.section}>
        <div
          className={styles.container}
          aria-busy={isLoading}
        >
          <div className={styles.containerPattern} />

          {/* FULL WIDTH MEDIA */}
          <div className={styles.visual}>
            <div className={styles.visualFrame}>
              <div className={styles.visualBackground}>
                {isLoading ? (
                  <span
                    className={`${styles.skeletonBlock} ${styles.skeletonImage}`}
                    aria-hidden="true"
                  />
                ) : award?.image ? (
                <video
                  className={styles.awardVideo}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  aria-hidden="true"
                >
                  <source
                    src="/videos/Ai.mp4"
                    type="video/mp4"
                  />
                </video>
                ) : (
                  <>
                    <div className={styles.rings}>
                      <span />
                      <span />
                      <span />
                      <span />
                    </div>

                    <div className={styles.symbol}>
                      <Aperture
                        size={100}
                        strokeWidth={0.65}
                      />

                      <Sparkles
                        className={styles.sparkle}
                        size={28}
                        strokeWidth={1}
                      />
                    </div>
                  </>
                )}
              </div>

              {/* CAMERA QUALITY */}
              <div
                className={styles.cameraTopBar}
                aria-hidden="true"
              >
                <span className={styles.cameraQuality}>
                  4K UHD
                </span>
              </div>

              {/* CAMERA GRID */}
              <div
                className={styles.cameraGrid}
                aria-hidden="true"
              >
                <span />
                <span />
              </div>
            </div>

            {/* FOCUS CORNERS OUTSIDE THE IMAGE */}
            <div
              className={styles.focusOverlay}
              aria-hidden="true"
            >
              <span
                className={`${styles.focusCorner} ${styles.focusTopLeft}`}
              />

              <span
                className={`${styles.focusCorner} ${styles.focusTopRight}`}
              />

              <span
                className={`${styles.focusCorner} ${styles.focusBottomLeft}`}
              />

              <span
                className={`${styles.focusCorner} ${styles.focusBottomRight}`}
              />
            </div>
          </div>

          {/* RECORD INDICATOR - BOTTOM LEFT OF THE CARD */}
          <div
            className={styles.cameraBottomBar}
            aria-hidden="true"
          >
            <div className={styles.recordIndicator}>
              <span className={styles.recordDot} />
              <span>REC</span>
            </div>
          </div>

          {/* CONTENT BELOW MEDIA */}
          <div className={styles.content}>
            {isLoading ? (
              <div
                className={styles.skeletonContent}
                aria-hidden="true"
              >
                <span
                  className={`${styles.skeletonBlock} ${styles.skeletonEyebrow}`}
                />

                <div className={styles.skeletonDescription}>
                  <span className={styles.skeletonBlock} />
                  <span className={styles.skeletonBlock} />
                  <span className={styles.skeletonBlock} />

                  <span
                    className={`${styles.skeletonBlock} ${styles.skeletonShort}`}
                  />
                </div>

                <div className={styles.skeletonDescriptionSecondary}>
                  <span className={styles.skeletonBlock} />
                  <span className={styles.skeletonBlock} />

                  <span
                    className={`${styles.skeletonBlock} ${styles.skeletonMedium}`}
                  />
                </div>
              </div>
            ) : hasError || !award ? (
              <div className={styles.description}>
                <p>
                  {isArabic
                    ? "تعذر تحميل بيانات الجائزة. يرجى المحاولة مرة أخرى."
                    : "Unable to load award details. Please try again."}
                </p>
              </div>
            ) : (
              <>
                {award.short && (
                  <div className={styles.short}>
                    <p>{award.short}</p>
                  </div>
                )}

                {award.details && (
                  <div
                    className={styles.description}
                    dangerouslySetInnerHTML={{
                      __html: award.details,
                    }}
                  />
                )}
              </>
            )}

            {/* REGISTER BUTTON */}
            <div className={styles.bottomActions}>
              <Link
                href="/ai-award/register/"
                className={styles.mainButton}
              >
                <span className={styles.topKey} />

                <span className={styles.buttonText}>
                  {t.joinNow}
                </span>

                <span className={styles.bottomKey1} />
                <span className={styles.bottomKey2} />
              </Link>
            </div>
          </div>

        </div>
      </section>
    </main>
  );
}
