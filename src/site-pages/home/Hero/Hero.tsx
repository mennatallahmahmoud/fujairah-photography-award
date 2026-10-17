"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Image from "next/image";
import gsap from "gsap";
import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import {
  getHeroSection,
  type HeroSlide,
} from "@/services/site/home";
import styles from "./Hero.module.css";
import Link from "next/link";

const SLIDE_DURATION = 5000;
const TRANSITION_DURATION = 800;
const DRAG_THRESHOLD = 100;

type Direction = "next" | "previous";

type Phase =
  | "idle"
  | "entering"
  | "dragging"
  | "canceling";

export default function AwardHero() {
  const { locale, isArabic } = useLanguage();

  const messages =
    locale === "ar" ? arMessages : enMessages;

  const t = messages.hero;

  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [incomingIndex, setIncomingIndex] = useState<
    number | null
  >(null);

  const [direction, setDirection] =
    useState<Direction>("next");

  const [phase, setPhase] = useState<Phase>("idle");
  const [dragOffset, setDragOffset] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const dragStartX = useRef(0);
  const dragOffsetRef = useRef(0);

  const textRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const descriptionRef =
    useRef<HTMLParagraphElement | null>(null);
  const buttonRef = useRef<HTMLAnchorElement | null>(null);

  const transitionTimer = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  const currentSlide = slides[currentIndex];

  // ================================================
  // FETCH HERO DATA
  // ================================================

  useEffect(() => {
    let isMounted = true;

    async function loadHero() {
      setIsLoading(true);
      setError(false);

      setSlides([]);
      setCurrentIndex(0);
      setIncomingIndex(null);
      setPhase("idle");
      setDragOffset(0);
      dragOffsetRef.current = 0;

      if (transitionTimer.current) {
        clearTimeout(transitionTimer.current);
        transitionTimer.current = null;
      }

      try {
        const response = await getHeroSection(locale);

        if (!isMounted) return;

        setSlides(response.data);
      } catch (err) {
        console.error("Failed to load Hero data:", err);

        if (isMounted) {
          setError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadHero();

    return () => {
      isMounted = false;
    };
  }, [locale, retryKey]);

  // ================================================
  // SLIDER HELPERS
  // ================================================

  const clearTransitionTimer = useCallback(() => {
    if (transitionTimer.current) {
      clearTimeout(transitionTimer.current);
      transitionTimer.current = null;
    }
  }, []);

  const completeTransition = useCallback(
    (targetIndex: number) => {
      clearTransitionTimer();

      transitionTimer.current = setTimeout(() => {
        setCurrentIndex(targetIndex);
        setIncomingIndex(null);
        setPhase("idle");
        setDragOffset(0);
        dragOffsetRef.current = 0;
      }, TRANSITION_DURATION);
    },
    [clearTransitionTimer],
  );

  const changeSlide = useCallback(
    (
      targetIndex: number,
      slideDirection: Direction,
    ) => {
      if (
        targetIndex === currentIndex ||
        incomingIndex !== null ||
        phase !== "idle" ||
        targetIndex < 0 ||
        targetIndex >= slides.length
      ) {
        return;
      }

      clearTransitionTimer();

      setDirection(slideDirection);
      setIncomingIndex(targetIndex);
      setDragOffset(0);
      dragOffsetRef.current = 0;
    },
    [
      currentIndex,
      incomingIndex,
      phase,
      slides.length,
      clearTransitionTimer,
    ],
  );

  // ================================================
  // PREPARE INCOMING SLIDE
  // ================================================

  useLayoutEffect(() => {
    if (incomingIndex === null || phase !== "idle") {
      return;
    }

    let secondFrame = 0;

    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        setPhase("entering");
      });
    });

    return () => {
      cancelAnimationFrame(firstFrame);

      if (secondFrame) {
        cancelAnimationFrame(secondFrame);
      }
    };
  }, [incomingIndex, phase]);

  // ================================================
  // AUTOPLAY
  // ================================================

  useEffect(() => {
    if (
      slides.length < 2 ||
      incomingIndex !== null ||
      phase !== "idle" ||
      isLoading
    ) {
      return;
    }

    const interval = setInterval(() => {
      const nextIndex =
        (currentIndex + 1) % slides.length;

      changeSlide(nextIndex, "next");
    }, SLIDE_DURATION);

    return () => clearInterval(interval);
  }, [
    currentIndex,
    incomingIndex,
    phase,
    slides.length,
    isLoading,
    changeSlide,
  ]);

  // ================================================
  // COMPLETE TRANSITION
  // ================================================

  useEffect(() => {
    if (
      phase !== "entering" ||
      incomingIndex === null
    ) {
      return;
    }

    completeTransition(incomingIndex);

    return () => {
      clearTransitionTimer();
    };
  }, [
    phase,
    incomingIndex,
    completeTransition,
    clearTransitionTimer,
  ]);

  // ================================================
  // CLEANUP
  // ================================================

  useEffect(() => {
    return () => {
      clearTransitionTimer();
    };
  }, [clearTransitionTimer]);

  // ================================================
  // TEXT ANIMATION
  // ================================================

  useLayoutEffect(() => {
    if (!currentSlide) return;

    const elements = [
      titleRef.current,
      descriptionRef.current,
      buttonRef.current,
    ].filter(Boolean);

    if (!elements.length) return;

    const context = gsap.context(() => {
      gsap.set(titleRef.current, {
        opacity: 0,
        y: 45,
      });

      gsap.set(descriptionRef.current, {
        opacity: 0,
        x: 35,
      });

      gsap.set(buttonRef.current, {
        opacity: 0,
        y: 25,
      });

      const timeline = gsap.timeline();

      timeline
        .to(titleRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "power3.out",
        })
        .to(
          descriptionRef.current,
          {
            opacity: 1,
            x: 0,
            duration: 0.65,
            ease: "power3.out",
          },
          "-=0.4",
        )
        .to(
          buttonRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: "power3.out",
          },
          "-=0.3",
        );
    }, textRef);

    return () => context.revert();
  }, [currentIndex, currentSlide]);

  // ================================================
  // DRAG / SWIPE
  // ================================================

  const handlePointerDown = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    const target = event.target as HTMLElement;

    if (target.closest("button")) return;

    if (
      slides.length < 2 ||
      incomingIndex !== null ||
      phase !== "idle"
    ) {
      return;
    }

    dragStartX.current = event.clientX;
    dragOffsetRef.current = 0;

    setDirection("next");
    setDragOffset(0);
    setPhase("dragging");

    event.currentTarget.setPointerCapture(
      event.pointerId,
    );
  };

  const handlePointerMove = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    if (phase !== "dragging") return;

    const offset = event.clientX - dragStartX.current;

    dragOffsetRef.current = offset;
    setDragOffset(offset);
  };

  const finishDrag = (
    targetIndex: number,
    slideDirection: Direction,
  ) => {
    clearTransitionTimer();

    setDirection(slideDirection);
    setIncomingIndex(targetIndex);
    setDragOffset(0);
    dragOffsetRef.current = 0;
    setPhase("entering");
  };

  const cancelDrag = () => {
    clearTransitionTimer();

    setDragOffset(0);
    dragOffsetRef.current = 0;
    setPhase("canceling");

    transitionTimer.current = setTimeout(() => {
      setIncomingIndex(null);
      setPhase("idle");
      setDirection("next");
    }, TRANSITION_DURATION);
  };

  const handlePointerUp = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    if (phase !== "dragging") return;

    const offset = dragOffsetRef.current;

    if (Math.abs(offset) >= DRAG_THRESHOLD) {
      if (offset < 0) {
        const nextIndex =
          (currentIndex + 1) % slides.length;

        finishDrag(nextIndex, "next");
      } else {
        const previousIndex =
          (currentIndex - 1 + slides.length) %
          slides.length;

        finishDrag(previousIndex, "previous");
      }
    } else {
      cancelDrag();
    }

    if (
      event.currentTarget.hasPointerCapture(
        event.pointerId,
      )
    ) {
      event.currentTarget.releasePointerCapture(
        event.pointerId,
      );
    }
  };

  const handlePointerCancel = () => {
    if (phase === "dragging") {
      cancelDrag();
    }
  };

  const handlePointClick = (index: number) => {
    if (
      index === currentIndex ||
      incomingIndex !== null ||
      phase !== "idle"
    ) {
      return;
    }

    changeSlide(
      index,
      index > currentIndex ? "next" : "previous",
    );
  };

  // ================================================
  // SLIDE TRANSFORMS
  // ================================================

  const getIncomingTransform = () => {
    if (direction === "next") {
      if (phase === "dragging") {
        return `translate3d(calc(100% + ${dragOffset}px), 0, 0)`;
      }

      if (phase === "entering") {
        return "translate3d(0, 0, 0)";
      }

      return "translate3d(100%, 0, 0)";
    }

    if (phase === "dragging") {
      return `translate3d(calc(-100% + ${dragOffset}px), 0, 0)`;
    }

    if (phase === "entering") {
      return "translate3d(0, 0, 0)";
    }

    return "translate3d(-100%, 0, 0)";
  };

  const incomingClassName = [
    styles.sliderImage,
    styles.incomingSlide,
    phase === "dragging" ? styles.draggingSlide : "",
    phase === "entering" || phase === "canceling"
      ? styles.sliderTransition
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  // ================================================
  // RENDER
  // ================================================

  return (
    <section className={styles.hero}>
      {/* Static Top Image */}
      <div
        className={styles.staticImage}
        data-page-layer="background"
      >
        <Image
          src="/Menna/fujairah-photography-award/images/1717512964.jpg"
          alt=""
          fill
          priority
          className={styles.image}
          sizes="100vw"
        />

        <div className={styles.staticOverlay}>
          <Image
            src="/Menna/fujairah-photography-award/images/fpa-opening-card.svg"
            alt={t.awardAlt}
            width={200}
            height={100}
            priority
            className={styles.overlayImage}
          />
        </div>
      </div>

      {/* White Band */}
      <div
        className={styles.whiteBand}
        data-page-layer="content"
      >
        <div className={styles.bandContent}>
          <span>{t.whiteBand}</span>
        </div>
      </div>

      {/* Main Slider */}
      <div
        className={`${styles.sliderWrapper} ${
          phase === "dragging" ? styles.isDragging : ""
        }`}
        data-page-layer="background"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      >
        {isLoading ? (
          /* Skeleton Loading */
          <div
            className={styles.heroSkeleton}
            role="status"
            aria-label={t.loading}
            aria-live="polite"
          >
            <div
              className={styles.heroSkeletonImage}
              aria-hidden="true"
            />

            <div className={styles.heroSkeletonContent}>
              <div className={styles.heroSkeletonInner}>
                <span
                  className={`${styles.heroSkeletonBlock} ${styles.heroSkeletonTitle}`}
                />

                <span
                  className={`${styles.heroSkeletonBlock} ${styles.heroSkeletonSubtitle}`}
                />

                <span
                  className={`${styles.heroSkeletonBlock} ${styles.heroSkeletonDescription}`}
                />

                <span
                  className={`${styles.heroSkeletonBlock} ${styles.heroSkeletonButton}`}
                />
              </div>
            </div>
          </div>
        ) : error ? (
          /* API Error */
          <div
            className={styles.bottomContent}
            role="alert"
          >
            <div className={styles.bottomInner}>
              <p>{t.error}</p>

            </div>
          </div>
        ) : currentSlide ? (
          <>
            {/* Current Slide */}
            <div className={styles.sliderImage}>
              <Image
                src={currentSlide.image}
                alt=""
                fill
                priority={currentIndex === 0}
                draggable={false}
                className={styles.image}
                sizes="calc(100vw - 20px)"
              />
            </div>

            {/* Incoming Slide */}
            {incomingIndex !== null &&
              slides[incomingIndex] && (
                <div
                  className={incomingClassName}
                  style={{
                    transform: getIncomingTransform(),
                  }}
                >
                  <Image
                    src={slides[incomingIndex].image}
                    alt=""
                    fill
                    draggable={false}
                    className={styles.image}
                    sizes="calc(100vw - 20px)"
                  />
                </div>
              )}

            {/* Bottom Content */}
            <div
              className={styles.bottomContent}
              data-page-layer="content"
            >
              <div
                ref={textRef}
                className={styles.bottomInner}
              >
                <h1 ref={titleRef}>
                  {currentSlide.title}
                </h1>

                <p ref={descriptionRef}>
                  {currentSlide.subtitle}
                </p>

              </div>
            </div>

            {/* Navigation */}
            <div
              className={`${styles.slideNavigation} ${
                isArabic ? styles.slideNavigationArabic : ""
              }`}
              onPointerDown={(event) =>
                event.stopPropagation()
              }
              onPointerMove={(event) =>
                event.stopPropagation()
              }
              onPointerUp={(event) =>
                event.stopPropagation()
              }
            >
              <div className={styles.slidePoints}>
                {slides.map((slide, index) => (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={t.slideLabel.replace(
                      "{number}",
                      String(index + 1),
                    )}
                    aria-current={
                      index === currentIndex
                        ? "true"
                        : undefined
                    }
                    className={`${
                      styles.slidePoint
                    } ${
                      index === currentIndex
                        ? styles.activePoint
                        : ""
                    }`}
                    onPointerDown={(event) =>
                      event.stopPropagation()
                    }
                    onClick={(event) => {
                      event.stopPropagation();
                      handlePointClick(index);
                    }}
                  />
                ))}
              </div>

              <div className={styles.slideCounter}>
                <span>
                  {String(currentIndex + 1).padStart(
                    2,
                    "0",
                  )}
                </span>

                <span className={styles.counterLine} />

                <span>
                  {String(slides.length).padStart(
                    2,
                    "0",
                  )}
                </span>
              </div>
            </div>
          </>
        ) : (
          /* Empty Response */
          <div
            className={styles.bottomContent}
            role="status"
          >
            <div className={styles.bottomInner}>
              <p>{t.error}</p>

            </div>
          </div>
        )}
      </div>
    </section>
  );
}
