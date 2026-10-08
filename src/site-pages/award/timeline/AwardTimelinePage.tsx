"use client";

import Link from "next/link";
import styles from "./AwardTimelinePage.module.css";

type TimelineItem = {
  id: number;
  month: string;
  day?: string;
  year: string;
  label: string;
  title: string;
};

const timelineItems: TimelineItem[] = [
  {
    id: 1,
    month: "OCT",
    day: "08",
    year: "2024",
    label: "SEASON 07",
    title: "New Season Announcement",
  },
  {
    id: 2,
    month: "SEP",
    day: "16",
    year: "2025",
    label: "LAST DAY TO SUBMIT",
    title: "Submission Deadline",
  },
  {
    id: 3,
    month: "OCT",
    year: "2025",
    label: "FINAL ANNOUNCEMENT",
    title: "Award Ceremony",
  },
];

export default function AwardTimelinePage() {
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

              <span>THE JOURNEY</span>
            </div>

            <h1>Award Timeline</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">Home</Link>

              <span>/</span>

              <span>Award Timeline</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          INTRO
          ===================================================== */}

      <section className={styles.intro}>
        <div className={styles.introInner}>

          <div className={styles.introStatement}>
            <p>
              A journey that begins with{" "}
              <span>submission.</span>
            </p>

            <p>
              Passes through{" "}
              <span>evaluation.</span>
            </p>

            <p>
              Culminates in the{" "}
              <span>distribution of awards.</span>
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          TIMELINE / MILESTONES
          ===================================================== */}

      <section className={styles.timelineSection}>
        <div className={styles.timelineInner}>
          {timelineItems.map((item, index) => (
            <article
              key={item.id}
              className={`${styles.milestone} ${
                index % 2 === 1 ? styles.milestoneReverse : ""
              }`}
            >
              <div className={styles.milestoneNumber}>
                <span>0{item.id}</span>
              </div>

              <div className={styles.milestoneDate}>
                <span className={styles.month}>
                  {item.month}
                </span>

                {item.day && (
                  <span className={styles.day}>
                    {item.day}
                  </span>
                )}

                <span className={styles.year}>
                  {item.year}
                </span>
              </div>

              <div className={styles.milestoneContent}>
                <span className={styles.milestoneLabel}>
                  {item.label}
                </span>

                <h2>{item.title}</h2>

              </div>
            </article>
          ))}
        </div>
      </section>

    </main>
  );
}