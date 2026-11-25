"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BrainCircuit, Aperture, Sparkles } from "lucide-react";

import { useLanguage } from "@/components/providers/LanguageProvider";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import {
  getAIAward,
  type AIAward,
} from "@/services/site/aiAward";

import styles from "./AIAwardPage.module.css";
import Image from "next/image";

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
      <section className={styles.pageHeader}>
        <div className={styles.headerPattern}>
          <div className={styles.aiVisual}>
            <div className={styles.aiGlow} />
            <div className={styles.aiGrid} />

            <div className={styles.aiOrbit}>
              <span className={styles.orbitDot} />
            </div>

            <div className={styles.aiOrbitInner} />

            <BrainCircuit className={styles.aiBrain} />

            <span className={`${styles.aiNode} ${styles.nodeOne}`} />
            <span className={`${styles.aiNode} ${styles.nodeTwo}`} />
            <span className={`${styles.aiNode} ${styles.nodeThree}`} />
            <span className={`${styles.aiNode} ${styles.nodeFour}`} />
          </div>
        </div>

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            {/* <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{t.eyebrow}</span>
            </div> */}

            <h1>{award?.title || t.title}</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">{t.home}</Link>
              <span>/</span>
              <span>{award?.title || t.title}</span>
            </div>
          </div>
        </div>
      </section>

      {/* AI AWARD CONTENT */}
      <section className={styles.section}>
        <div
          className={styles.container}
          aria-busy={isLoading}
        >
          <div className={styles.containerPattern} />

          {/* IMAGE SIDE */}
          <div className={styles.visual}>
            <div className={styles.visualFrame}>
              <div className={styles.visualBackground}>
                {isLoading ? (
                  <span
                    className={`${styles.skeletonBlock} ${styles.skeletonImage}`}
                    aria-hidden="true"
                  />
                ) : award?.image ? (
                  <Image
                    src={award.image}
                    alt={award.title}
                    fill
                    unoptimized
                    className={styles.awardImage}
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                ) : (
                  <>
                    <div className={styles.rings}>
                      <span />
                      <span />
                      <span />
                      <span />
                    </div>

                    <div className={styles.symbol}>
                      <Aperture size={100} strokeWidth={0.65} />

                      <Sparkles
                        className={styles.sparkle}
                        size={28}
                        strokeWidth={1}
                      />
                    </div>
                  </>
                )}

                <span className={`${styles.corner} ${styles.cornerTop}`} />

                <span className={`${styles.corner} ${styles.cornerBottom}`} />
              </div>
            </div>
          </div>

          {/* CONTENT SIDE */}
          <div className={styles.content}>
            {isLoading ? (
              <div
                className={styles.skeletonContent}
                aria-hidden="true"
              >
                <span
                  className={`${styles.skeletonBlock} ${styles.skeletonEyebrow}`}
                />

                <span
                  className={`${styles.skeletonBlock} ${styles.skeletonTitle}`}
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

            {/* BOTTOM REGISTER BUTTON */}
            <div className={styles.bottomActions}>
              <Link
                href="/ai-award/register/"
                className={styles.mainButton}
              >
                <span className={styles.topKey} />
                <span className={styles.text}>{t.joinNow}</span>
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