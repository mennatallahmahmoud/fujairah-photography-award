"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import gsap from "gsap";

import { getChairmanMessage } from "@/services/chairman";
import { getExecutiveDirectorMessage } from "@/services/executiveDirector";

import type { ChairmanData } from "@/services/chairman";
import type { ExecutiveDirectorData } from "@/services/executiveDirector";

import styles from "./LeadershipMessages.module.css";

type LeaderId = "chairman" | "director";

type LeaderState = {
  id: LeaderId;
  data: ChairmanData | ExecutiveDirectorData | null;
  href: string;
  loading: boolean;
  error: boolean;
};

const MESSAGE_LENGTH = 220;

function stripHtml(value: string): string {
  return value
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|div|li|h[1-6])>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function getMessageExcerpt(details: string | null | undefined): string {
  if (!details?.trim()) return "";

  const text = stripHtml(details);

  if (text.length <= MESSAGE_LENGTH) return text;

  const excerpt = text.slice(0, MESSAGE_LENGTH);
  const lastSpace = excerpt.lastIndexOf(" ");
  const safeEnd =
    lastSpace > MESSAGE_LENGTH * 0.7 ? lastSpace : MESSAGE_LENGTH;

  return `${excerpt.slice(0, safeEnd).trim()}…`;
}


function getIdentityLines(value: string | null | undefined): string[] {
  return (value ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function LeaderSkeleton({ reverse }: { reverse: boolean }) {
  return (
    <article
      className={`${styles.leader} ${
        reverse ? styles.director : styles.chairman
      } ${styles.skeletonLeader}`}
      aria-hidden="true"
    >
      <div className={styles.photoArea}>
        <div className={styles.photo}>
          <div className={styles.skeleton} />
        </div>

        <div className={`${styles.corner} ${styles.topLeft}`} />
        <div className={`${styles.corner} ${styles.topRight}`} />
        <div className={`${styles.corner} ${styles.bottomLeft}`} />
        <div className={`${styles.corner} ${styles.bottomRight}`} />
      </div>

      <div className={styles.quote}>
        <div className={styles.quoteContent}>
          <div className={`${styles.skeleton} ${styles.skeletonRole}`} />
          <div className={`${styles.skeleton} ${styles.skeletonLine}`} />
          <div className={`${styles.skeleton} ${styles.skeletonLine}`} />
          <div
            className={`${styles.skeleton} ${styles.skeletonLine} ${styles.shortLine}`}
          />
          <div className={styles.skeletonFooter}>
            <div className={`${styles.skeleton} ${styles.skeletonName}`} />
          </div>
        </div>
      </div>

      <div className={styles.identity}>
        <span className={styles.identityAccent} />
        <div>
          <div className={`${styles.skeleton} ${styles.skeletonIdentity}`} />
          <div
            className={`${styles.skeleton} ${styles.skeletonIdentityRole}`}
          />
        </div>
      </div>
    </article>
  );
}

export default function LeadershipMessages() {
  const locale = useLocale();
  const t = useTranslations("leadershipMessages");
  const isArabic = locale === "ar";

  const sectionRef = useRef<HTMLElement | null>(null);
  const chairmanRef = useRef<HTMLElement | null>(null);
  const directorRef = useRef<HTMLElement | null>(null);
  const axisRef = useRef<HTMLDivElement | null>(null);

  const [leaders, setLeaders] = useState<LeaderState[]>([
    {
      id: "chairman",
      data: null,
      href: "/about/chairman",
      loading: true,
      error: false,
    },
    {
      id: "director",
      data: null,
      href: "/about/executive-director",
      loading: true,
      error: false,
    },
  ]);

  useEffect(() => {
    let active = true;

    async function loadMessages() {
      const results = await Promise.allSettled([
        getChairmanMessage(isArabic ? "ar" : "en"),
        getExecutiveDirectorMessage(isArabic ? "ar" : "en"),
      ]);

      if (!active) return;

      const chairmanResult = results[0];
      const directorResult = results[1];

      setLeaders([
        {
          id: "chairman",
          data:
            chairmanResult.status === "fulfilled" &&
            chairmanResult.value?.title
              ? chairmanResult.value
              : null,
          href: "/about/chairman-message",
          loading: false,
          error:
            chairmanResult.status === "rejected" ||
            !chairmanResult.value?.title,
        },
        {
          id: "director",
          data:
            directorResult.status === "fulfilled" &&
            directorResult.value?.title
              ? directorResult.value
              : null,
          href: "/about/executive-director-message",
          loading: false,
          error:
            directorResult.status === "rejected" ||
            !directorResult.value?.title,
        },
      ]);
    }

    loadMessages();

    return () => {
      active = false;
    };
  }, [isArabic]);

  useEffect(() => {
    if (leaders.some((leader) => leader.loading)) return;

    const section = sectionRef.current;
    const chairmanElement = chairmanRef.current;
    const directorElement = directorRef.current;
    const axisElement = axisRef.current;

    if (!section) return;

    const visibleLeaders = [
      chairmanElement,
      directorElement,
    ].filter((element): element is HTMLElement => element !== null);

    if (!visibleLeaders.length) return;

    const context = gsap.context(() => {
      gsap.set(visibleLeaders, {
        opacity: 0,
        x: (index) => (index === 0 ? -60 : 60),
      });

      if (axisElement) {
        gsap.set(axisElement, {
          opacity: 0,
          scaleY: 0.7,
        });
      }

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;

          gsap.to(visibleLeaders, {
            opacity: 1,
            x: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: "power3.out",
            overwrite: "auto",
          });

          if (axisElement) {
            gsap.to(axisElement, {
              opacity: 1,
              scaleY: 1,
              duration: 0.7,
              ease: "power2.out",
              overwrite: "auto",
            });
          }

          observer.disconnect();
        },
        { threshold: 0.1 },
      );

      observer.observe(section);

      return () => observer.disconnect();
    }, section);

    return () => context.revert();
  }, [leaders]);

  const chairman = leaders.find((leader) => leader.id === "chairman")!;
  const director = leaders.find((leader) => leader.id === "director")!;

  function renderLeader(leader: LeaderState, reverse: boolean) {
    if (leader.loading) {
      return <LeaderSkeleton reverse={reverse} />;
    }

    const data = leader.data;

    if (leader.error || !data) {
      return (
        <article
          className={`${styles.leader} ${
            reverse ? styles.director : styles.chairman
          } ${styles.errorLeader}`}
          role="status"
        >
          <p className={styles.errorMessage}>{t("unavailable")}</p>
        </article>
      );
    }

    const excerpt = getMessageExcerpt(data.details);
    const identityLines = getIdentityLines(data.short);
    const imageUrl = data.image?.trim() ?? "";

    const identityName = identityLines[0];
    const identityRoles = identityLines.slice(1, 2);

    return (
      <article
        ref={reverse ? directorRef : chairmanRef}
        className={`${styles.leader} ${
          reverse ? styles.director : styles.chairman
        }`}
      >
        {imageUrl ? (
          <Link
            href={leader.href}
            className={styles.photoArea}
            aria-label={`${t("readMore")}: ${data.title}`}
          >
            <div className={styles.photo}>
              <Image
                src={imageUrl}
                alt={data.title}
                fill
                unoptimized
                priority={!reverse}
                sizes="(max-width: 768px) 80vw, 25vw"
              />
              <div className={styles.photoShade} />
            </div>

            <div className={`${styles.corner} ${styles.topLeft}`} />
            <div className={`${styles.corner} ${styles.topRight}`} />
            <div className={`${styles.corner} ${styles.bottomLeft}`} />
            <div className={`${styles.corner} ${styles.bottomRight}`} />
          </Link>
        ) : (
          <div className={`${styles.photoArea} ${styles.photoUnavailable}`}>
            <span>{t("imageUnavailable")}</span>
            <div className={`${styles.corner} ${styles.topLeft}`} />
            <div className={`${styles.corner} ${styles.topRight}`} />
            <div className={`${styles.corner} ${styles.bottomLeft}`} />
            <div className={`${styles.corner} ${styles.bottomRight}`} />
          </div>
        )}

        <div className={styles.quote}>
          <div className={styles.quoteContent}>
            <div className={styles.quoteHeader}>
              <span>{data.title}</span>
            </div>

            {excerpt ? (
              <p className={styles.message}>
                <span className={styles.openingQuote} aria-hidden="true">
                  “
                </span>
                {excerpt}
                <span className={styles.closingQuote} aria-hidden="true">
                  ”
                </span>
              </p>
            ) : (
              <p className={styles.missingMessage}>
                {t("messageUnavailable")}
              </p>
            )}

            <div className={styles.quoteFooter}>
              <Link href={leader.href} className={styles.readMore}>
                {t("readMore")}
                <span className={styles.readMoreArrow} aria-hidden="true">
                  ↗
                </span>
              </Link>
            </div>
          </div>
        </div>

        {identityName && (
          <div className={styles.identity}>
            {!reverse && <span className={styles.identityAccent} />}

            <div className={styles.identityText}>
              <strong className={styles.identityName}>
                {identityName}
              </strong>

              {identityRoles.map((role, index) => (
                <span
                  className={styles.identityRole}
                  key={`${role}-${index}`}
                >
                  {role}
                </span>
              ))}
            </div>

            {reverse && <span className={styles.identityAccent} />}
          </div>
        )}
      </article>
    );
  }

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      dir={isArabic ? "rtl" : "ltr"}
      data-page-layer="background"
    >
      <div className={styles.noise} aria-hidden="true" />
      <div className={styles.grid} aria-hidden="true" />
      <div className={styles.glow} aria-hidden="true" />

      <div className={styles.backgroundText} aria-hidden="true">
        {t("backgroundText")}
      </div>

      <div className={styles.content} data-page-layer="content">
        <header className={styles.header}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowLine} />
            <span className={styles.eyebrowText}>{t("eyebrow")}</span>
            <span className={styles.eyebrowLine} />
          </div>

          <h2 className={styles.heading}>{t("heading")}</h2>

          <p className={styles.description}>{t("description")}</p>
        </header>

        <div className={styles.editorial}>
          <div className={styles.leaderColumn}>
            {renderLeader(chairman, false)}
          </div>

          <div
            ref={axisRef}
            className={styles.centerAxis}
            aria-hidden="true"
          >
            <span className={styles.axisLine} />
            <span className={styles.axisDot} />
            <span className={styles.axisLine} />
            <span className={styles.axisLabel}>{t("axisLabel")}</span>
          </div>

          <div className={styles.leaderColumn}>
            {renderLeader(director, true)}
          </div>
        </div>
      </div>
    </section>
  );
}