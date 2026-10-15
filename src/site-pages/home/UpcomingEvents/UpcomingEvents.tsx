
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ArrowUpLeft,
  ArrowUpRight,
} from "lucide-react";
import gsap from "gsap";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import styles from "./UpcomingEvents.module.css";
import { imagePath } from "@/services/imagePath";

export default function UpcomingEvents() {
  const { locale } = useLanguage();
  const isArabic = locale === "ar";

  const sectionRef = useRef<HTMLElement | null>(null);

  const content = isArabic
    ? arMessages.homeUpcomingEvents
    : enMessages.homeUpcomingEvents;

  const ArrowIcon = isArabic ? ArrowUpLeft : ArrowUpRight;

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const revealElements = Array.from(
      section.querySelectorAll<HTMLElement>("[data-reveal]")
    );

    const visualElement = section.querySelector<HTMLElement>(
      "[data-reveal-visual]"
    );

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      gsap.set([...revealElements, ...(visualElement ? [visualElement] : [])], {
        clearProps: "all",
      });

      return;
    }

    const context = gsap.context(() => {
      gsap.set(revealElements, {
        autoAlpha: 0,
        y: 28,
      });

      if (visualElement) {
        gsap.set(visualElement, {
          autoAlpha: 0,
          scale: 0.88,
          y: 12,
        });
      }
    }, section);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        const timeline = gsap.timeline();

        timeline.to(
          revealElements,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.85,
            ease: "power3.out",
            stagger: 0.13,
            clearProps: "transform",
          },
          0
        );

        if (visualElement) {
          timeline.to(
            visualElement,
            {
              autoAlpha: 1,
              scale: 1,
              y: 0,
              duration: 1,
              ease: "power3.out",
              clearProps: "transform",
            },
            0.18
          );
        }

        observer.unobserve(section);
      },
      {
        threshold: 0.2,
      }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      context.revert();
    };
  }, [isArabic]);

  return (
    <section
      ref={sectionRef}
      dir={isArabic ? "rtl" : "ltr"}
      aria-labelledby="upcoming-events-title"
      className={styles.section}
    >
      <div className={styles.grid} aria-hidden="true" />
      <div className={styles.glow} aria-hidden="true" />

      <div className={styles.backgroundText} aria-hidden="true">
        {content.backgroundText}
      </div>

      <div className={styles.container}>
        <header className={styles.heading}>
          <div className={styles.headingMain}>
            <span className={styles.eyebrow} data-reveal>
              <span className={styles.eyebrowLine} />
              {content.eyebrow}
            </span>

            <h2
              id="upcoming-events-title"
              className={styles.title}
              data-reveal
            >
              {content.title}
            </h2>
          </div>

          <p className={styles.description} data-reveal>
            {content.description}
          </p>
        </header>

        <div className={styles.emptyState}>
          <div
            className={styles.emptyVisual}
            aria-hidden="true"
            data-reveal-visual
          >
            <span className={styles.visualRing}>
              <CalendarDays size={30} strokeWidth={1} />
            </span>
          </div>

          <div className={styles.emptyContent}>
            <span className={styles.status} data-reveal>
              <span className={styles.statusDot} />
              {content.status}
            </span>

            <div className={styles.titleRow} data-reveal>
              <h3 className={styles.emptyTitle}>
                {content.emptyTitle}
              </h3>

              <Link
                href="/events/workshops"
                className={styles.arrow}
                aria-label={content.viewEventsLabel}
              >
                <ArrowIcon size={19} strokeWidth={1.4} />
              </Link>
            </div>

            <p className={styles.emptyDescription} data-reveal>
              {content.emptyDescription}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
