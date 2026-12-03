
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import styles from "./Jury.module.css";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { getJury, type JuryMember } from "@/services/site/jury";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Messages = {
  backgroundText: string,
  eyebrow: string;
  title: string;
  description: string;
  season: string;
  chairman: string;
  loading: string;
  empty: string;
  error: string;
  retry: string;
  noImage: string;
  viewAll: string;
};

function getMessages(locale: "en" | "ar"): Messages {
  const messages = locale === "ar" ? arMessages : enMessages;
  return messages.homeJury as Messages;
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p\s*>/gi, "\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

const COUNTRY_FLAGS: Record<string, string> = {
  "united arab emirates": "/images/uae-flag.svg",
  "الإمارات العربية المتحدة": "/images/uae-flag.svg",
  "الامارات العربية المتحدة": "/images/uae-flag.svg",
  "الإمارات": "/images/uae-flag.svg",

  australia: "/images/australia-flag.svg",
  "أستراليا": "/images/australia-flag.svg",
  "استراليا": "/images/australia-flag.svg",

  egypt: "/images/egy-flag.svg",
  "مصر": "/images/egy-flag.svg",
  "جمهورية مصر العربية": "/images/egy-flag.svg",
};

function getCountryFlag(nationality: string) {
  return COUNTRY_FLAGS[nationality.trim().toLowerCase()] ?? null;
}


function MemberData({
  member,
  messages,
  isChairman = false,
  dir,
}: {
  member: JuryMember;
  messages: Messages;
  isChairman?: boolean;
  dir: "ltr" | "rtl";
}) {
  const fullDescription = stripHtml(member.description || "").trim();

  const descriptionWords = fullDescription
    .split(/\s+/)
    .filter(Boolean);

  const maxWords = 38;
  const hasMore = descriptionWords.length > maxWords;

  const description = descriptionWords
    .slice(0, maxWords)
    .join(" ");

  return (
    <div className={styles.memberData} dir={dir}>
      <div className={styles.dataHeader}>
        <span className={styles.role}>
          {isChairman ? messages.chairman : member.title}
        </span>

        {/* <span className={styles.season}>
          {messages.season} {member.seasonNumber}
        </span> */}
      </div>

      <div className={styles.dataBody}>
        <h3>{member.name}</h3>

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

        {/* {description && (
          <p>
            {description}
            {hasMore && "..."}
          </p>
        )} */}
      </div>

      <div className={styles.dataAccent} />
    </div>
  );
}

function MemberPhoto({
  member,
  noImageLabel,
}: {
  member: JuryMember;
  noImageLabel: string;
}) {
  return (
    <div className={styles.memberPhoto}>
      {member.image ? (
        <Image
          src={member.image}
          alt={member.name}
          fill
          sizes="210px"
          className={styles.photo}
        />
      ) : (
        <div className={styles.noImage}>{noImageLabel}</div>
      )}
    </div>
  );
}

function Chairman({
  member,
  messages,
  dir,
}: {
  member: JuryMember;
  messages: Messages;
  dir: "ltr" | "rtl";
}) {
  return (
    <div className={styles.chairman}>
      <MemberPhoto
        member={member}
        noImageLabel={messages.noImage}
      />

      <MemberData
        member={member}
        messages={messages}
        isChairman
        dir={dir}
      />
    </div>
  );
}

function JuryRow({
  members,
  reverse = false,
  messages,
  dir,
}: {
  members: JuryMember[];
  reverse?: boolean;
  messages: Messages;
  dir: "ltr" | "rtl";
}) {
  return (
    <div
      className={`${styles.juryRow} ${
        reverse ? styles.reverse : ""
      }`}
    >
      {members.map((member) => (
        <div className={styles.memberPair} key={member.id}>
          {reverse ? (
            <>
              <MemberData
                member={member}
                messages={messages}
                dir={dir}
              />

              <MemberPhoto
                member={member}
                noImageLabel={messages.noImage}
              />
            </>
          ) : (
            <>
              <MemberPhoto
                member={member}
                noImageLabel={messages.noImage}
              />

              <MemberData
                member={member}
                messages={messages}
                dir={dir}
              />
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function SkeletonCard({ photoFirst = true }: { photoFirst?: boolean }) {
  const photo = (
    <div
      className={`${styles.memberPhoto} ${styles.skeletonPhoto}`}
    />
  );

  const data = (
    <div
      className={`${styles.memberData} ${styles.skeletonData}`}
    >
      <div className={styles.dataHeader}>
        <span className={styles.skeletonLine} />
        <span className={styles.skeletonLine} />
      </div>

      <div className={styles.dataBody}>
        <span className={styles.skeletonLine} />
        <span className={styles.skeletonLine} />
        <span className={styles.skeletonLine} />
      </div>

      <div className={styles.dataAccent} />
    </div>
  );

  return (
    <div className={styles.memberPair}>
      {photoFirst ? (
        <>
          {photo}
          {data}
        </>
      ) : (
        <>
          {data}
          {photo}
        </>
      )}
    </div>
  );
}

function JurySkeleton() {
  return (
    <div
      className={styles.juryComposition}
      aria-busy="true"
    >
      <div className={styles.chairman}>
        <div
          className={`${styles.memberPhoto} ${styles.skeletonPhoto}`}
        />

        <div
          className={`${styles.memberData} ${styles.skeletonData}`}
        >
          <div className={styles.dataHeader}>
            <span className={styles.skeletonLine} />
            <span className={styles.skeletonLine} />
          </div>

          <div className={styles.dataBody}>
            <span className={styles.skeletonLine} />
            <span className={styles.skeletonLine} />
            <span className={styles.skeletonLine} />
          </div>

          <div className={styles.dataAccent} />
        </div>
      </div>

      <div className={styles.juryRow}>
        <SkeletonCard />
        <SkeletonCard />
      </div>

      <div className={styles.juryRow}>
        <SkeletonCard photoFirst={false} />
        <SkeletonCard photoFirst={false} />
      </div>
    </div>
  );
}

export default function Jury() {
  const { locale } = useLanguage();

  const currentLocale: "en" | "ar" =
    locale === "ar" ? "ar" : "en";

  const dir = currentLocale === "ar" ? "rtl" : "ltr";
  const messages = getMessages(currentLocale);

  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const compositionRef = useRef<HTMLDivElement | null>(null);

  const [members, setMembers] = useState<JuryMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchMembers() {
      setLoading(true);
      setError(false);

      try {
        const data = await getJury(currentLocale);

        if (!cancelled) {
          setMembers(Array.isArray(data) ? data : []);
              console.log(data);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to fetch jury members:", err);
          setMembers([]);
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchMembers();

    

    return () => {
      cancelled = true;
    };
  }, [currentLocale, retryKey]);

  useEffect(() => {
    if (loading || error || members.length === 0) {
      return;
    }

    const section = sectionRef.current;
    const header = headerRef.current;
    const composition = compositionRef.current;

    if (!section || !header || !composition) {
      return;
    }

    gsap.set(composition, {
      opacity: 0,
      scale: 0.7,
    });

    gsap.set(header, {
      opacity: 0,
      x: dir === "rtl" ? 100 : -100,
    });

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        const timeline = gsap.timeline();

        timeline
          .to(composition, {
            opacity: 1,
            scale: 1,
            duration: 1.5,
            ease: "power3.out",
          })
          .to(
            header,
            {
              opacity: 1,
              x: 0,
              duration: 0.9,
              ease: "power3.out",
            },
            "-=1.1",
          );

        observer.unobserve(section);
      },
      { threshold: 0.15 },
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
    };
  }, [loading, error, members, dir]);

  const chairman = members[0];
  const remainingMembers = members.slice(1);
  const rows: JuryMember[][] = [];

  for (let index = 0; index < remainingMembers.length; index += 2) {
    rows.push(remainingMembers.slice(index, index + 2));
  }

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      data-page-layer="background"
      dir={dir}
    >
      <div className={styles.noise} />
      <div className={styles.grid} />
      <div className={styles.glow} />

      {/* <div className={styles.backgroundText} aria-hidden="true">
        {messages.backgroundText}
      </div> */}

      <div
        className={styles.content}
        data-page-layer="content"
      >
        <div className={styles.juryLayout}>
          <header
            ref={headerRef}
            className={styles.header}
            dir={dir}
          >
            {/* <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />

              <span className="text-[#ee6c4d]">
                {messages.eyebrow}
              </span>
            </div> */}

            <h2 className="text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-white md:text-4xl lg:text-5xl">
              {messages.title}
            </h2>

            {members[0]?.seasonNumber && (
              <span className="block mt-1 text-xl font-semibold text-[#ee6c4d] md:text-2xl">
                {members[0].seasonNumber}
              </span>
            )}

            <Link href="/jury/" className={styles.viewAll}>
              <span>{messages.viewAll}</span>

              <span className={styles.viewAllArrow} aria-hidden="true">
                {dir === "rtl" ? (
                  <ArrowRight
                    className={styles.rtlArrow}
                    size={17}
                  />
                ) : (
                  <ArrowRight size={17} />
                )}
              </span>
            </Link>

            {/* <p className="max-w-sm text-xs leading-6 text-[#ffffff52] md:text-sm md:leading-7">
              {messages.description}
            </p> */}
          </header>

          <div className={styles.juryContent}>
            {loading ? (
              <JurySkeleton />
            ) : error ? (
              <div className={styles.stateMessage} role="alert">
                <p>{messages.error}</p>

                <button
                  type="button"
                  className={styles.retryButton}
                  onClick={() => setRetryKey((value) => value + 1)}
                >
                  {messages.retry}
                </button>
              </div>
            ) : members.length === 0 ? (
              <p className={styles.stateMessage}>
                {messages.empty}
              </p>
            ) : (
              <div
                ref={compositionRef}
                className={styles.juryComposition}
              >
                <Chairman
                  member={chairman}
                  messages={messages}
                  dir={dir}
                />

                {rows.map((row, index) => (
                  <JuryRow
                    key={row.map((member) => member.id).join("-")}
                    members={row}
                    reverse={index % 2 === 1}
                    messages={messages}
                    dir={dir}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
