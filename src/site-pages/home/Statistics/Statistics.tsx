
"use client";

import { useEffect, useRef } from "react";
import styles from "./Statistics.module.css";

import {
  Award,
  Globe2,
  MapPin,
  UsersRound,
  ArrowUpRight,
} from "lucide-react";
import gsap from "gsap";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import { imagePath } from "@/services/imagePath";

const statistics = [
  {
    value: "17",
    suffix: "YEARS",
    key: "years",
    icon: Award,
  },
  {
    value: "+1200",
    suffix: "",
    key: "participants",
    icon: Globe2,
  },
  {
    value: "+75",
    suffix: "",
    key: "countries",
    icon: MapPin,
  },
  {
    value: "+500",
    suffix: "",
    key: "uaeParticipants",
    icon: UsersRound,
  },
] as const;

export default function Statistics() {
  const { locale } = useLanguage();
  const isArabic = locale === "ar";

  const content =
    locale === "ar"
      ? arMessages.homeStatistics
      : enMessages.homeStatistics;

  const sectionRef = useRef<HTMLElement | null>(null);
  const numberRefs = useRef<HTMLSpanElement[]>([]);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const numberElements = numberRefs.current.filter(Boolean);

    if (!numberElements.length) return;

    const directions = isArabic
      ? [
          { x: 0, y: -180 },
          { x: -180, y: 0 },
          { x: 0, y: 180 },
          { x: 180, y: 0 },
        ]
      : [
          { x: 0, y: -180 },
          { x: 180, y: 0 },
          { x: 0, y: 180 },
          { x: -180, y: 0 },
        ];

    numberElements.forEach((element, index) => {
      const direction = directions[index] ?? { x: 0, y: 180 };

      gsap.set(element, {
        opacity: 0,
        x: direction.x,
        y: direction.y,
      });
    });

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        const timeline = gsap.timeline();

        numberElements.forEach((element, index) => {
          timeline.to(
            element,
            {
              opacity: 1,
              x: 0,
              y: 0,
              duration: 1,
              ease: "power3.out",
            },
            index * 0.12
          );
        });

        observer.unobserve(section);
      },
      {
        threshold: 0.2,
      }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
    };
  }, [isArabic]);

  return (
    <section
      ref={sectionRef}
      dir={isArabic ? "rtl" : "ltr"}
      className={`section relative flex min-h-screen w-full items-center overflow-hidden px-6 py-20 text-[#f7f5f3] md:px-10 lg:px-16 ${styles.section}`}
    >
      <div className={styles.noise} />
      <div className={styles.grid} />
      <div className={styles.glow} />

      <div className={styles.backgroundText}>
        {content.backgroundText}
      </div>

      <div className="relative mx-auto w-full max-w-[1750px]">
        {/* Heading */}
        <div className="mx-auto mb-8 flex w-full max-w-[1500px] flex-col gap-4 px-6 md:mb-10 md:flex-row md:items-end md:justify-between lg:px-10 xl:px-14">
          <div>
            <span className="mb-3 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#ee6c4d] md:text-xs">
              <span className="h-px w-7 shrink-0 bg-[#ee6c4d]" />
              {content.eyebrow}
            </span>

            <h2 className="text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-white md:text-4xl lg:text-5xl">
              {content.title}
            </h2>
          </div>

          <p className="max-w-sm text-xs leading-6 text-[#ffffff52] md:text-sm md:leading-7">
            {content.description}
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 border-y border-white/15 sm:grid-cols-2 lg:grid-cols-4">
          {statistics.map((stat, index) => {
            const Icon = stat.icon;
            const item = content.items[stat.key];

            return (
              <article
                key={stat.key}
                className={`group relative flex min-h-[390px] flex-col px-0 py-10 sm:px-8 lg:min-h-[430px] lg:px-8 lg:py-12
                  ${
                    index !== 0
                      ? `border-t border-white/15 sm:border-t-0 ${
                          isArabic ? "sm:border-r" : "sm:border-l"
                        }`
                      : ""
                  }
                  ${
                    index === 2
                      ? "sm:border-t sm:border-white/15 lg:border-t-0"
                      : ""
                  }
                `}
              >
                {/* Top Row */}
                <div className="flex items-start justify-between">
                  <div
                    className="flex h-16 w-16 items-center justify-center rounded-full border border-white/20 text-[#ee6c4d] transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:border-[#ee6c4d]"
                  >
                    <Icon size={29} strokeWidth={1.5} />
                  </div>

                  <span
                    dir="ltr"
                    className="font-mono text-[10px] tracking-[0.3em] text-white/30"
                  >
                    0{index + 1}
                  </span>
                </div>

                {/* Number */}
                <div className="mt-auto">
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
                      {stat.value}
                    </span>

                    {stat.suffix && (
                      <span className="mb-3 text-[10px] font-semibold tracking-[0.25em] text-[#ee6c4d]">
                        {content.yearsSuffix}
                      </span>
                    )}
                  </div>

                  {/* Accent line */}
                  <div className="mt-6 flex items-center gap-3">
                    <span className="h-[2px] w-10 bg-white/25 transition-all duration-500 group-hover:w-16 group-hover:bg-[#ee6c4d]" />

                    <span className="text-[10px] uppercase tracking-[0.22em] text-white/35">
                      {content.awardName}
                    </span>
                  </div>

                  {/* Text */}
                  <div className="mt-7 max-w-[300px]">
                    <h3 className="text-lg font-medium leading-tight tracking-[-0.015em]">
                      {item.label}

                      <span className="block text-[#ee6c4d]">
                        {item.highlight}
                      </span>
                    </h3>

                    <p className="mt-4 text-[13px] leading-6 text-white/50">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Corner Arrow */}
                <div
                  className={`
                    absolute bottom-10
                    ${
                      isArabic
                        ? "left-6 lg:left-8"
                        : "right-6 lg:right-8"
                    }
                    flex h-8 w-8 items-center justify-center
                    rounded-full border border-white/10
                    text-white/30
                    transition-all duration-500
                    group-hover:border-[#ee6c4d]/50
                    group-hover:text-[#ee6c4d]
                  `}
                >
                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.5}
                    className={isArabic ? "scale-x-[-1]" : ""}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
