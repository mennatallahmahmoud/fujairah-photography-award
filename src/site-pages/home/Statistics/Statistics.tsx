
"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Statistics.module.css";

import {
  Award,
  Globe2,
  MapPin,
  UsersRound,
} from "lucide-react";
import gsap from "gsap";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import {
  getSettings,
  type SettingsStats,
} from "@/services/site/settings";

const statistics = [
  {
    key: "seasons",
    icon: Award,
  },
  {
    key: "participants",
    icon: Globe2,
  },
  {
    key: "countries",
    icon: MapPin,
  },
  {
    key: "uaeParticipants",
    icon: UsersRound,
  },
] as const;

export default function Statistics() {
  const { locale } = useLanguage();
  const isArabic = locale === "ar";

  const [stats, setStats] = useState<SettingsStats | null>(null);

  useEffect(() => {
    let cancelled = false;

    getSettings(locale)
      .then((settings) => {
        if (!cancelled) {
          setStats(settings.stats);
        }
      })
      .catch((error) => {
        console.error("Failed to load statistics:", error);
      });

    return () => {
      cancelled = true;
    };
  }, [locale]);

  const content =
    locale === "ar"
      ? arMessages.homeStatistics
      : enMessages.homeStatistics;

  const sectionRef = useRef<HTMLElement | null>(null);
  const numberRefs = useRef<HTMLSpanElement[]>([]);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!stats || hasAnimatedRef.current) return;

    const section = sectionRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasAnimatedRef.current) return;

        hasAnimatedRef.current = true;

        numberRefs.current.forEach((element, index) => {
          if (!element) return;

          const stat = statistics[index];

          if (!stat) return;

          const rawValue =
            stats[
              stat.key === "uaeParticipants"
                ? "uae_participants"
                : stat.key
            ];

          const target = Number(rawValue);

          if (!Number.isFinite(target)) return;

          const counter = { value: 0 };

          element.textContent = "0";

          gsap.to(counter, {
            value: target,
            duration: 2,
            delay: index * 0.15,
            ease: "power2.out",
            onUpdate: () => {
              element.textContent = Math.floor(
                counter.value
              ).toLocaleString();
            },
            onComplete: () => {
              element.textContent = target.toLocaleString();
            },
          });
        });

        observer.disconnect();
      },
      {
        threshold: 0.2,
      }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
    };
  }, [stats]);

  return (
    <section
      ref={sectionRef}
      dir={isArabic ? "rtl" : "ltr"}
      className={`section relative flex min-h-screen w-full items-center overflow-hidden px-6 py-20 text-[#f7f5f3] md:px-10 lg:px-16 ${styles.section}`}
    >
      <div className={styles.noise} />
      <div className={styles.grid} />
      <div className={styles.glow} />

      <div className="relative mx-auto min-h-[calc(100svh-160px)] w-full max-w-[1750px]">
        {/* Heading */}
        <div className="mx-auto mb-8 flex w-full max-w-[1500px] flex-col gap-4 px-6 md:mb-10 md:flex-row md:items-end md:justify-between lg:px-10 xl:px-14">
          <div>
            <h2 className="text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-[#19154f] md:text-4xl lg:text-5xl">
              {content.title}
            </h2>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className={`${styles.cards} absolute bottom-10 end-0 grid w-full max-w-[1050px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5 me-32`}>
          {statistics.map((stat, index) => {
            const Icon = stat.icon;
            const item = content.items[stat.key];

            const rawValue =
              stats?.[
                stat.key === "uaeParticipants"
                  ? "uae_participants"
                  : stat.key
              ];

            const value =
              rawValue !== null && rawValue !== undefined
                ? `${rawValue}`
                : "—";

            return (
              <article
                key={stat.key}
                className={`group relative isolate flex aspect-square min-w-0 flex-col justify-between overflow-hidden rounded-[22px] p-5 shadow-xl sm:p-6 lg:p-5 xl:p-6 ${styles.statCard}`}
              >
                <div className={styles.containerNoise} />
                <div className={styles.cardGrid} />

                {/* Top Row */}
                <div className="relative z-10 flex items-start justify-between">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full sm:h-14 sm:w-14 ${styles.iconWrapper}`}>
                    <Icon
                      size={24}
                      strokeWidth={1.5}
                      className={`transition-colors duration-300 ${styles.cardIcon}`}
                    />
                  </div>
                </div>

                {/* Number & Text */}
                <div className="relative z-10 min-w-0">
                  <div
                    dir="ltr"
                    className={`flex min-w-0 items-end gap-2 ${
                      isArabic ? "justify-end" : ""
                    }`}
                  >
                    <span
                      ref={(element) => {
                        if (element) {
                          numberRefs.current[index] = element;
                        }
                      }}
                      className={`block max-w-full whitespace-nowrap text-[clamp(2rem,3.5vw,3.5rem)] font-medium leading-none tracking-[-0.075em] ${styles.cardNumber}`}
                    >
                      {value}
                    </span>
                  </div>

                  {/* Text */}
                  <div className="mt-4 max-w-full">
                    <h3 className={`break-words text-base font-bold leading-tight tracking-[-0.015em] sm:text-lg ${styles.cardLabel}`}>
                      {item.label}

                      <span className="mt-1 block break-words text-[#ee6c4d]">
                        {item.highlight}
                      </span>
                    </h3>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
