"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Aperture, Globe2 } from "lucide-react";

import styles from "./JuryPage.module.css";
import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import { getJury, type JuryMember } from "@/services/site/jury";

const COUNTRY_FLAGS: Record<string, string> = {
  "united arab emirates": "/Menna/fujairah-photography-award/images/uae-flag.svg",
  "الإمارات العربية المتحدة": "/Menna/fujairah-photography-award/images/uae-flag.svg",
  "الإمارات": "/Menna/fujairah-photography-award/images/uae-flag.svg",
  australia: "/Menna/fujairah-photography-award/images/australia-flag.svg",
  "أستراليا": "/Menna/fujairah-photography-award/images/australia-flag.svg",
  "استراليا": "/Menna/fujairah-photography-award/images/australia-flag.svg",
};

function getCountryFlag(nationality: string) {
  return COUNTRY_FLAGS[nationality.trim().toLowerCase()] ?? null;
}


export default function JuryPage() {
  const { locale } = useLanguage();

  const messages = locale === "ar" ? arMessages : enMessages;
  const t = messages.jury;
  const isArabic = locale === "ar";

  const [members, setMembers] = useState<JuryMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function loadJury() {
      setIsLoading(true);
      setError(false);

      try {
        const data = await getJury(locale);

        if (isMounted) {
          setMembers(data);
        }
      } catch (err) {
        console.error("Failed to load jury members:", err);

        if (isMounted) {
          setError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadJury();

    return () => {
      isMounted = false;
    };
  }, [locale, retryKey]);

  const retry = useCallback(() => {
    setRetryKey((current) => current + 1);
  }, []);

  return (
    <main className={styles.page} dir={isArabic ? "rtl" : "ltr"}>
      {/* PAGE HEADER */}
      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{t.eyebrow}</span>
            </div>

            <h1>{t.title}</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">{t.home}</Link>
              <span>/</span>
              <span>{t.title}</span>
            </div>
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section className={styles.intro}>
        <div className={styles.introInner}>
          <div className={styles.sectionHeading}>
            <span>{t.introEyebrow}</span>
            <h2>{t.introTitle}</h2>
          </div>
        </div>
      </section>

      {/* JURY MEMBERS */}
      <section className={styles.jurySection}>
        <div className={styles.juryInner}>
          {isLoading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <article
                key={`jury-skeleton-${index}`}
                className={`${styles.member} ${
                  index === 0 ? styles.featuredMember : ""
                } ${index % 2 !== 0 ? styles.reverse : ""} ${
                  styles.memberSkeleton
                }`}
                aria-hidden="true"
              >
                <div className={styles.memberImageWrap}>
                  <span className={styles.skeletonNumber} />

                  <div className={styles.memberImage}>
                    <span className={styles.skeletonImage} />
                  </div>
                </div>

                <div className={styles.memberContent}>
                  <span
                    className={`${styles.skeletonLine} ${styles.skeletonSeason}`}
                  />

                  <span
                    className={`${styles.skeletonLine} ${styles.skeletonName}`}
                  />

                  <span
                    className={`${styles.skeletonLine} ${styles.skeletonRole}`}
                  />

                  <span
                    className={`${styles.skeletonLine} ${styles.skeletonCountry}`}
                  />

                  <div className={styles.memberDivider} />

                  <div className={styles.skeletonBio}>
                    <span className={styles.skeletonLine} />
                    <span className={styles.skeletonLine} />
                    <span className={styles.skeletonLine} />
                    <span
                      className={`${styles.skeletonLine} ${styles.skeletonShort}`}
                    />
                  </div>
                </div>
              </article>
            ))
          ) : error ? (
            <div className={styles.juryMessage} role="alert">
              <p>{t.error}</p>

              <button type="button" onClick={retry}>
                {t.retry}
              </button>
            </div>
          ) : members.length === 0 ? (
            <div className={styles.juryMessage}>
              <p>{t.empty}</p>
            </div>
          ) : (
            members.map((member, index) => (
              <article
                key={member.id}
                className={`${styles.member} ${
                  index === 0 ? styles.featuredMember : ""
                } ${index % 2 !== 0 ? styles.reverse : ""}`}
              >
                {/* IMAGE */}
                <div className={styles.memberImageWrap}>
                  <div className={styles.memberNumber}>
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div className={styles.memberImage}>
                    {member.image ? (
                      <Image
                        src={member.image}
                        alt={member.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className={styles.memberImageElement}
                      />
                    ) : (
                      <div className={styles.memberImagePlaceholder}>
                        <Aperture size={42} strokeWidth={1} />
                      </div>
                    )}
                  </div>
                </div>

                {/* CONTENT */}
                <div className={styles.memberContent}>
                  <div className={styles.memberSeason}>
                    <span className={styles.eyebrowLine} />
                    <span>
                      {t.season} {member.seasonNumber}
                    </span>
                  </div>

                  <h3>{member.name}</h3>

                  <div className={styles.memberRole}>
                    <span>{member.title}</span>
                  </div>

                  {/* NATIONALITY */}
                  {member.nationality && (
                    <div className={styles.country}>
                      {(() => {
                        const flag = getCountryFlag(member.nationality);

                        return flag ? (
                          <Image
                            src={flag}
                            alt=""
                            width={24}
                            height={16}
                            className={styles.countryFlag}
                          />
                        ) : null;
                      })()}

                      <span>{member.nationality}</span>
                    </div>
                  )}

                  <div className={styles.memberDivider} />

                  {/* DESCRIPTION */}
                  <div
                    className={styles.memberBio}
                    dangerouslySetInnerHTML={{
                      __html: member.description || "",
                    }}
                  />
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
