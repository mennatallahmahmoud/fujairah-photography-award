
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
    suffix: true,
  },
  {
    key: "participants",
    icon: Globe2,
    suffix: false,
  },
  {
    key: "countries",
    icon: MapPin,
    suffix: false,
  },
  {
    key: "uaeParticipants",
    icon: UsersRound,
    suffix: false,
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
  

  // useEffect(() => {
  //   const section = sectionRef.current;

  //   if (!section) return;

  //   const numberElements = numberRefs.current.filter(Boolean);

  //   if (!numberElements.length) return;

  //   const directions = isArabic
  //     ? [
  //         { x: 0, y: -180 },
  //         { x: -180, y: 0 },
  //         { x: 0, y: 180 },
  //         { x: 180, y: 0 },
  //       ]
  //     : [
  //         { x: 0, y: -180 },
  //         { x: 180, y: 0 },
  //         { x: 0, y: 180 },
  //         { x: -180, y: 0 },
  //       ];

  //   numberElements.forEach((element, index) => {
  //     const direction = directions[index] ?? { x: 0, y: 180 };

  //     gsap.set(element, {
  //       opacity: 0,
  //       x: direction.x,
  //       y: direction.y,
  //     });
  //   });

  //   const observer = new IntersectionObserver(
  //     ([entry]) => {
  //       if (!entry.isIntersecting) return;

  //       const timeline = gsap.timeline();

  //       numberElements.forEach((element, index) => {
  //         timeline.to(
  //           element,
  //           {
  //             opacity: 1,
  //             x: 0,
  //             y: 0,
  //             duration: 1,
  //             ease: "power3.out",
  //           },
  //           index * 0.12
  //         );
  //       });

  //       observer.unobserve(section);
  //     },
  //     {
  //       threshold: 0.2,
  //     }
  //   );

  //   observer.observe(section);

  //   return () => {
  //     observer.disconnect();
  //   };
  // }, [isArabic]);
  
  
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

          element.textContent = "+0";

          gsap.to(counter, {
            value: target,
            duration: 2,
            delay: index * 0.15,
            ease: "power2.out",
            onUpdate: () => {
              element.textContent = `+${Math.floor(
                counter.value
              ).toLocaleString()}`;
            },
            onComplete: () => {
              element.textContent = `+${target.toLocaleString()}`;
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

      {/* <div className={styles.backgroundText}>
        {content.backgroundText}
      </div> */}

      <div className="relative mx-auto w-full max-w-[1750px]">
        {/* Heading */}
        <div className="mx-auto mb-8 flex w-full max-w-[1500px] flex-col gap-4 px-6 md:mb-10 md:flex-row md:items-end md:justify-between lg:px-10 xl:px-14">
          <div>
            {/* <span className="mb-3 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#ee6c4d] md:text-xs">
              <span className="h-px w-7 shrink-0 bg-[#ee6c4d]" />
              {content.eyebrow}
            </span> */}

            <h2 className="text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-[#19154f] md:text-4xl lg:text-5xl">
              {content.title}
            </h2>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 relative bg-[#19154f] rounded-[22px] px-4 shadow-xl">
          <div className={styles.containerNoise} />
          <div className={styles.grid} />
          {statistics.map((stat, index) => {
            const Icon = stat.icon;
            const item = content.items[stat.key];
            const rawValue = stats?.[
              stat.key === "uaeParticipants"
                ? "uae_participants"
                : stat.key
            ];

            const value =
              rawValue !== null && rawValue !== undefined
                ? `+${rawValue}`
                : "—";

            return (
              <article
                key={stat.key}
                className={`group relative flex min-h-[150px] flex-col px-0 py-10 sm:px-8 lg:min-h-[200px] lg:px-8 lg:py-12
                  ${
                    index !== 0
                      ? `border-t border-white/10 sm:border-t-0 ${
                          isArabic ? "sm:border-r" : "sm:border-l"
                        }`
                      : ""
                  }
                  ${
                    index === 2
                      ? "sm:border-t sm:border-white/10 lg:border-t-0"
                      : ""
                  }
                `}
              >
                {/* Top Row */}
                <div className="flex items-start justify-between">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/10 text-white transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:border-[#ee6c4d]">
                    <Icon
                      size={29}
                      strokeWidth={1.5}
                      className="text-white transition-colors duration-300 group-hover:text-[#ee6c4d]"
                    />
                  </div>

                  </div>

                {/* Number */}
                <div>
                  <div
                    dir="ltr"
                    className={`flex items-end gap-3 ${
                      isArabic ? "justify-end" : ""
                    }`}
                  >
                    <span
                      ref={(element) => {
                        if (element) {
                          numberRefs.current[index] = element;
                        }
                      }}
                      className="block text-[60px] font-medium leading-none tracking-[-0.075em] sm:text-[92px] lg:text-[95px]"
                    >
                      {value}
                    </span>

                  </div>

                  {/* Text */}
                  <div className="mt-7 max-w-[300px]">
                    <h3 className="text-lg font-bold leading-tight tracking-[-0.015em]">
                      {item.label}

                      <span className="block text-[#ee6c4d]">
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
