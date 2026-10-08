"use client";

import Image from "next/image";
import Link from "next/link";

import { juryMembers } from "./juryData";
import styles from "./JuryPage.module.css";

export default function JuryPage() {
  return (
    <main className={styles.page}>
      {/* =====================================================
          PAGE HEADER
          ===================================================== */}

      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>THE CREATIVE EYE</span>
            </div>

            <h1>The Jury</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">Home</Link>

              <span>/</span>

              <span>The Jury</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          INTRO
          ===================================================== */}

      <section className={styles.intro}>
        <div className={styles.introInner}>
          <div className={styles.sectionHeading}>
            <span>MEET THE MINDS</span>
            <h2>BEHIND THE LENS.</h2>
          </div>
        </div>
      </section>

      {/* =====================================================
          JURY MEMBERS
          ===================================================== */}

      <section className={styles.jurySection}>
        <div className={styles.juryInner}>
          {juryMembers.map((member, index) => (
            <article
              key={member.id}
              className={`${styles.member} ${
                member.featured ? styles.featuredMember : ""
              } ${index % 2 !== 0 ? styles.reverse : ""}`}
            >
              {/* =================================================
                  IMAGE
                  ================================================= */}

              <div className={styles.memberImageWrap}>
                <div className={styles.memberNumber}>
                  {member.id}
                </div>

                <div className={styles.memberImage}>
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className={styles.memberImageElement}
                  />
                </div>
              </div>

              {/* =================================================
                  CONTENT
                  ================================================= */}

              <div className={styles.memberContent}>
                <div className={styles.memberSeason}>
                  <span className={styles.eyebrowLine} />
                  <span>SEASON 07</span>
                </div>

                <h3>{member.name}</h3>

                <div className={styles.memberRole}>
                  <span>{member.role}</span>
                </div>

                {/* COUNTRY */}
                <div className={styles.country}>
                  <Image
                    src={member.countryCode}
                    alt={`${member.country} flag`}
                    width={24}
                    height={16}
                    className={styles.countryFlag}
                  />

                  <span>{member.country}</span>
                </div>

                <div className={styles.memberDivider} />

                <div className={styles.memberBio}>
                  {member.bio.map((paragraph, paragraphIndex) => (
                    <p key={`${member.id}-${paragraphIndex}`}>
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}