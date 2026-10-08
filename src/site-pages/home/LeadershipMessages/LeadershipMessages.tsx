


"use client";

import {
  useEffect,
  useRef,
} from "react";
import Image from "next/image";
import gsap from "gsap";
import styles from "./LeadershipMessages.module.css";

const leaders = [
  {
    id: "chairman",
    number: "01",
    role: "CHAIRMAN",
    name: "Chairman",
    image: "/images/chairman.png",
    message:
      "Photography has the power to preserve moments, reveal perspectives, and connect people through a single frame.",
  },
  {
    id: "director",
    number: "02",
    role: "EXECUTIVE DIRECTOR",
    name: "Executive Director",
    image: "/images/executive-director.png",
    message:
      "We believe in creating a platform where photographers can share their vision, challenge perspectives, and tell stories that deserve to be seen.",
  },
];

export default function LeadershipMessages() {
  const chairman = leaders[0];
  const director = leaders[1];

  const sectionRef = useRef<HTMLElement | null>(null);
  const chairmanRef = useRef<HTMLElement | null>(null);
  const directorRef = useRef<HTMLElement | null>(null);
  const axisRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const chairmanElement = chairmanRef.current;
    const directorElement = directorRef.current;
    const axisElement = axisRef.current;

    if (
      !section ||
      !chairmanElement ||
      !directorElement ||
      !axisElement
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          return;
        }

        const timeline = gsap.timeline();

        timeline
          .fromTo(
            chairmanElement,
            {
              opacity: 0,
              x: -100,
            },
            {
              opacity: 1,
              x: 0,
              duration: 0.9,
              ease: "power3.out",
            }
          )
          .fromTo(
            directorElement,
            {
              opacity: 0,
              x: 100,
            },
            {
              opacity: 1,
              x: 0,
              duration: 0.9,
              ease: "power3.out",
            },
            "<"
          )
          .fromTo(
            axisElement,
            {
              opacity: 0,
              scaleY: 0.7,
            },
            {
              opacity: 1,
              scaleY: 1,
              duration: 0.7,
              ease: "power2.out",
            },
            "-=0.5"
          );

        observer.unobserve(section);
      },
      {
        threshold: 0.15,
      }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      data-page-layer="background"
    >
      {/* Background */}
      <div className={styles.noise} />
      <div className={styles.grid} />
      <div className={styles.glow} />

      <div className={styles.backgroundText}>
        VISION
      </div>

      <div
        className={styles.content}
        data-page-layer="content"
      >
        {/* Heading */}
        <header className={styles.header}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowLine} />

            <span className="text-[#ee6c4d]">
              THE PEOPLE BEHIND THE VISION
            </span>
          </div>

          <h2 className="text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-white md:text-4xl lg:text-5xl">
            MESSAGES FROM THE LEADERSHIP
          </h2>

          <p className="mx-auto max-w-sm text-xs leading-6 text-[#ffffff52] md:text-sm md:leading-7">
            Thoughts, visions and messages from the
            leaders shaping the journey of Fujairah
            Photography Award.
          </p>
        </header>

        {/* Main editorial layout */}
        <div className={styles.editorial}>
          {/* Chairman */}
          <article
            ref={chairmanRef}
            className={`${styles.leader} ${styles.chairman}`}
          >
            {/* Photo */}
            <div className={styles.photoArea}>
              <div className={styles.photo}>
                <Image
                  src={chairman.image}
                  alt={chairman.name}
                  fill
                  priority
                  sizes="(max-width: 768px) 80vw, 27vw"
                />

                <div
                  className={styles.photoShade}
                />
              </div>

              <div
                className={`${styles.corner} ${styles.topLeft}`}
              />

              <div
                className={`${styles.corner} ${styles.topRight}`}
              />

              <div
                className={`${styles.corner} ${styles.bottomLeft}`}
              />

              <div
                className={`${styles.corner} ${styles.bottomRight}`}
              />
            </div>

            {/* Message */}
            <div className={styles.quote}>
              <div className={styles.quoteContent}>
                <div
                  className={styles.quoteHeader}
                >
                  <span>
                    {chairman.role}
                  </span>
                </div>

                <p>
                  “{chairman.message}”
                </p>

                <div
                  className={styles.quoteFooter}
                >
                  <span
                    className={styles.quoteLine}
                  />

                  <span>
                    {chairman.name}
                  </span>
                </div>
              </div>
            </div>

            {/* Identity */}
            <div className={styles.identity}>
              <span
                className={styles.identityAccent}
              />

              <div>
                <strong>
                  {chairman.name}
                </strong>

                <span>
                  {chairman.role}
                </span>
              </div>
            </div>
          </article>

          {/* Center Axis */}
          <div
            ref={axisRef}
            className={styles.centerAxis}
          >
            <span
              className={styles.axisLine}
            />

            <span
              className={styles.axisDot}
            />

            <span
              className={styles.axisLine}
            />

            <span
              className={styles.axisLabel}
            >
              LEADERSHIP
            </span>
          </div>

          {/* Executive Director */}
          <article
            ref={directorRef}
            className={`${styles.leader} ${styles.director}`}
          >
            {/* Message */}
            <div className={styles.quote}>
              <div className={styles.quoteContent}>
                <div
                  className={styles.quoteHeader}
                >
                  <span>
                    {director.role}
                  </span>
                </div>

                <p>
                  “{director.message}”
                </p>

                <div
                  className={styles.quoteFooter}
                >
                  <span>
                    {director.name}
                  </span>

                  <span
                    className={styles.quoteLine}
                  />
                </div>
              </div>
            </div>

            {/* Photo */}
            <div className={styles.photoArea}>
              <div className={styles.photo}>
                <Image
                  src={director.image}
                  alt={director.name}
                  fill
                  sizes="(max-width: 768px) 80vw, 27vw"
                />

                <div
                  className={styles.photoShade}
                />
              </div>

              <div
                className={`${styles.corner} ${styles.topLeft}`}
              />

              <div
                className={`${styles.corner} ${styles.topRight}`}
              />

              <div
                className={`${styles.corner} ${styles.bottomLeft}`}
              />

              <div
                className={`${styles.corner} ${styles.bottomRight}`}
              />
            </div>

            {/* Identity */}
            <div className={styles.identity}>
              <div>
                <strong>
                  {director.name}
                </strong>

                <span>
                  {director.role}
                </span>
              </div>

              <span
                className={styles.identityAccent}
              />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}