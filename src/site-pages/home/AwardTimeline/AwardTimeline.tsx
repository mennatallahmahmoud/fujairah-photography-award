"use client";

import { useEffect, useRef } from "react";
import styles from "./AwardTimeline.module.css";

type TimelineItem = {
  date: string;
  label: string;
  title: string;
  description: string;
};

const timelineItems: TimelineItem[] = [
  {
    date: "08 OCT 2024",
    label: "SEASON 07",
    title: "New Season Announcement",
    description:
      "The beginning of a new chapter in the Fujairah Photography Award.",
  },
  {
    date: "16 SEP 2025",
    label: "LAST DAY TO SUBMIT",
    title: "Submission Deadline",
    description:
      "The final moment to submit your work and become part of Season 07.",
  },
  {
    date: "OCT 2025",
    label: "AWARD CEREMONY",
    title: "Final Announcement",
    description:
      "The journey culminates as this season's winning photographs take the spotlight.",
  },
];

export default function AwardTimeline() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        section.classList.toggle(styles.isVisible, entry.isIntersecting);
      },
      {
        threshold: 0.35,
      },
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      data-page-layer="background"
    >
      <div className={styles.noise} />
      <div className={styles.grid} />
      <div className={styles.glow} />

      <div className={styles.backgroundText}>JOURNEY</div>

      <div
        className={styles.content}
        data-page-layer="content"
      >
        <header className={styles.header}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowLine} />
            <span className="text-[#ee6c4d]" >THE AWARD TIMELINE</span>
          </div>

          <h2 className="text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-white md:text-4xl lg:text-5xl">Every Moment Leads to the Final Frame</h2>

          <p className="max-w-sm text-xs leading-6 text-[#ffffff52] md:text-sm md:leading-7 mx-auto">
            From the announcement of a new season to the celebration
            of its winners.
          </p>
        </header>

        <div className={styles.timeline}>
          <div className={styles.timelineTrack}>
            <div className={styles.timelineProgress} />
          </div>

          {timelineItems.map((item, index) => (
            <article
              className={`${styles.timelineItem} ${
                index % 2 === 0
                  ? styles.itemTop
                  : styles.itemBottom
              }`}
              key={item.title}
              style={
                {
                  "--item-index": index,
                } as React.CSSProperties
              }
            >
              <div className={styles.itemMarker}>
                <span />
              </div>

              <div className={styles.itemContent}>
                <span className={styles.date}>{item.date}</span>

                <span className={styles.label}>{item.label}</span>

                <h3>{item.title}</h3>
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
}