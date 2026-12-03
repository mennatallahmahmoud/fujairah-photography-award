
"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import gsap from "gsap";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import {
  getHeroSection,
  type HeroSlide,
} from "@/services/site/home";

import styles from "./Hero.module.css";

const VIDEO_PATH = "/videos/award-video.mp4";

export default function AwardHero() {
  const { locale } = useLanguage();

  const messages =
    locale === "ar" ? arMessages : enMessages;

  const t = messages.hero;

  const [heroContent, setHeroContent] =
    useState<HeroSlide | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  const textRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const descriptionRef = useRef<HTMLParagraphElement | null>(null);


  useEffect(() => {
    let isMounted = true;

    async function loadHero() {
      setIsLoading(true);
      setError(false);
      setHeroContent(null);

      try {
        const response = await getHeroSection(locale);

        if (!isMounted) return;

        setHeroContent(response.data?.[0] ?? null);
      } catch (err) {
        console.error("Failed to load Hero data:", err);

        if (isMounted) {
          setError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadHero();

    return () => {
      isMounted = false;
    };
  }, [locale]);

  // ================================================
  // TEXT ANIMATION
  // ================================================

  useLayoutEffect(() => {
    if (!heroContent) return;

    const elements = [
      titleRef.current,
      descriptionRef.current,
    ].filter(Boolean);

    if (!elements.length) return;

    const context = gsap.context(() => {
      gsap.set(titleRef.current, {
        opacity: 0,
        y: 45,
      });

      gsap.set(descriptionRef.current, {
        opacity: 0,
        x: 35,
      });

      const timeline = gsap.timeline();

      timeline
        .to(titleRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "power3.out",
        })
        .to(
          descriptionRef.current,
          {
            opacity: 1,
            x: 0,
            duration: 0.65,
            ease: "power3.out",
          },
          "-=0.4",
        );
    }, textRef);

    return () => context.revert();
  }, [heroContent]);

  // ================================================
  // RENDER
  // ================================================

  return (
    <section className={styles.hero}>
      {/* Static Top Image */}
      <div
        className={styles.staticImage}
        data-page-layer="background"
      >
        <Image
          src="/images/hero-bg.jpg"
          alt=""
          fill
          priority
          className={styles.image}
          sizes="100vw"
        />

        <div className={styles.staticOverlay}>
          <Image
            src="/images/fpa-opening-card.svg"
            alt={t.awardAlt}
            width={200}
            height={100}
            priority
            className={styles.overlayImage}
          />
        </div>
      </div>

      {/* White Band */}
      <div
        className={styles.whiteBand}
        data-page-layer="content"
      >
        <div className={styles.bandContent}>
          <span>{t.whiteBand}</span>
        </div>
      </div>

      {/* Main Video Background */}
      <div
        className={styles.sliderWrapper}
        data-page-layer="background"
      >
        {/* Fixed Background Video */}
        <div className={styles.videoBackground}>
          <video
            className={styles.video}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
          >
            <source src={VIDEO_PATH} type="video/mp4" />
          </video>
        </div>

        {/* Loading Skeleton */}
        {isLoading ? (
          <div
            className={styles.heroSkeleton}
            role="status"
            aria-label={t.loading}
            aria-live="polite"
          >
            <div
              className={styles.heroSkeletonImage}
              aria-hidden="true"
            />

            <div className={styles.heroSkeletonContent}>
              <div className={styles.heroSkeletonInner}>
                <span
                  className={`${styles.heroSkeletonBlock} ${styles.heroSkeletonTitle}`}
                />

                <span
                  className={`${styles.heroSkeletonBlock} ${styles.heroSkeletonSubtitle}`}
                />

                <span
                  className={`${styles.heroSkeletonBlock} ${styles.heroSkeletonDescription}`}
                />
              </div>
            </div>
          </div>
        ) : error ? (
          /* API Error */
          <div
            className={styles.bottomContent}
            role="alert"
          >
            <div className={styles.bottomInner}>
              <p>{t.error}</p>
            </div>
          </div>
        ) : heroContent ? (
          /* Hero Content */
          <div className={styles.bottomContent}>
            <div
              ref={textRef}
              className={styles.bottomInner}
            >
              <h1 ref={titleRef}>
                {t.title}
              </h1>

              <p ref={descriptionRef}>
                {t.description}
              </p>
            </div>
          </div>
        ) : (
          /* Empty Response */
          <div
            className={styles.bottomContent}
            role="status"
          >
            <div className={styles.bottomInner}>
              <p>{t.error}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
