"use client";

import {
  Children,
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import styles from "./CinematicPageSlider.module.css";

type CinematicPageSliderProps = {
  children: ReactNode;
};

const TRANSITION_DURATION = 1000;
const WHEEL_LOCK_DURATION = 1100;

export default function CinematicPageSlider({
  children,
}: CinematicPageSliderProps) {
  const slides = Children.toArray(children);

const { locale } = useLanguage();
const isArabic = locale === "ar";

const messages = isArabic ? arMessages : enMessages;
const content = messages.homeSlider;

const slideTitles = [
  content.sections.home,
  content.sections.leadership,
  content.sections.timeline,
  content.sections.categories,
  content.sections.jury,
  content.sections.events,
  content.sections.news,
  content.sections.statistics,
];

const [currentIndex, setCurrentIndex] = useState(0);
const [isFooterVisible, setIsFooterVisible] = useState(false);  
  const [isTransitioning, setIsTransitioning] = useState(false);

  const currentIndexRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const wheelLockedRef = useRef(false);

  const transitionTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  const wheelTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 769px)");

    const syncScrollLock = () => {
      const shouldLock =
        mediaQuery.matches &&
        (currentIndex < slides.length - 1 || isTransitioning);

      document.documentElement.style.overflow = shouldLock
        ? "hidden"
        : "";

      document.body.style.overflow = shouldLock
        ? "hidden"
        : "";
    };

    syncScrollLock();

    mediaQuery.addEventListener("change", syncScrollLock);

    return () => {
      mediaQuery.removeEventListener("change", syncScrollLock);

      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [currentIndex, isTransitioning, slides.length]);




  useEffect(() => {
    const handleScroll = () => {
      setIsFooterVisible(window.scrollY > 0);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const goToSlide = useCallback(
    (targetIndex: number) => {
      const current = currentIndexRef.current;

      if (
        targetIndex < 0 ||
        targetIndex >= slides.length ||
        targetIndex === current ||
        isTransitioningRef.current
      ) {
        return;
      }

      currentIndexRef.current = targetIndex;
      isTransitioningRef.current = true;

      setCurrentIndex(targetIndex);
      setIsTransitioning(true);

      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }

      transitionTimerRef.current = setTimeout(() => {
        isTransitioningRef.current = false;
        setIsTransitioning(false);
      }, TRANSITION_DURATION);
    },
    [slides.length]
  );

  const goNext = useCallback(() => {
    const current = currentIndexRef.current;

    if (current >= slides.length - 1) {
      return;
    }

    goToSlide(current + 1);
  }, [goToSlide, slides.length]);

  const goPrevious = useCallback(() => {
    const current = currentIndexRef.current;

    if (current <= 0) {
      return;
    }

    /*
     * If the user is currently below the cinematic slider,
     * return to the top first.
     */
    if (window.scrollY > 0) {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    goToSlide(current - 1);
  }, [goToSlide]);

  /*
   * Desktop wheel navigation
   */
  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 769px)");

    const handleWheel = (event: WheelEvent) => {
      
      // Ignore wheel events coming from the chatbot.
      const target = event.target;

      if (
        target instanceof Element &&
        target.closest("[data-chatbot-root]")
      ) {
        return;
      }

      if (!mediaQuery.matches) {
        return;
      }

      if (Math.abs(event.deltaY) < 10) {
        return;
      }

      const current = currentIndexRef.current;
      const isAtLastSlide =
        current >= slides.length - 1;

      /*
       * ---------------------------------------------------
       * LAST SECTION → FOOTER
       * ---------------------------------------------------
       *
       * We only allow native browser scrolling when:
       *
       * 1. We are on the last cinematic section.
       * 2. The section transition has completely finished.
       * 3. The user is scrolling DOWN.
       *
       * This prevents the Footer from appearing while
       * Statistics is still entering the viewport.
       */
      if (isAtLastSlide && event.deltaY > 0) {
        if (isTransitioningRef.current) {
          event.preventDefault();
          return;
        }

        /*
         * Make absolutely sure the cinematic slider
         * starts at the top before native page scrolling.
         */
        if (window.scrollY === 0) {
          return;
        }

        return;
      }

      /*
       * ---------------------------------------------------
       * FOOTER → CINEMATIC SLIDER
       * ---------------------------------------------------
       *
       * If the browser has already scrolled below the
       * cinematic slider and the user scrolls UP,
       * take control again and return to the slider.
       */
      if (event.deltaY < 0 && window.scrollY > 0) {
        event.preventDefault();

        if (
          wheelLockedRef.current ||
          isTransitioningRef.current
        ) {
          return;
        }

        wheelLockedRef.current = true;

        goPrevious();

        if (wheelTimerRef.current) {
          clearTimeout(wheelTimerRef.current);
        }

        wheelTimerRef.current = setTimeout(() => {
          wheelLockedRef.current = false;
        }, WHEEL_LOCK_DURATION);

        return;
      }

      /*
       * ---------------------------------------------------
       * CINEMATIC NAVIGATION
       * ---------------------------------------------------
       */
      event.preventDefault();

      if (
        wheelLockedRef.current ||
        isTransitioningRef.current
      ) {
        return;
      }

      wheelLockedRef.current = true;

      if (event.deltaY > 0) {
        goNext();
      } else {
        goPrevious();
      }

      if (wheelTimerRef.current) {
        clearTimeout(wheelTimerRef.current);
      }

      wheelTimerRef.current = setTimeout(() => {
        wheelLockedRef.current = false;
      }, WHEEL_LOCK_DURATION);
    };

    window.addEventListener("wheel", handleWheel, {
      passive: false,
    });

    return () => {
      window.removeEventListener("wheel", handleWheel);

      if (wheelTimerRef.current) {
        clearTimeout(wheelTimerRef.current);
      }
    };
  }, [goNext, goPrevious, slides.length]);

  /*
   * Keyboard navigation
   */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const current = currentIndexRef.current;
      const isAtLastSlide =
        current >= slides.length - 1;

      /*
       * DOWN
       */
      if (
        event.key === "ArrowDown" ||
        event.key === "PageDown"
      ) {
        /*
         * On the last section, let the browser move
         * naturally toward the Footer only after the
         * transition has finished.
         */
        if (isAtLastSlide) {
          if (isTransitioningRef.current) {
            event.preventDefault();
          }

          return;
        }

        event.preventDefault();

        if (
          !wheelLockedRef.current &&
          !isTransitioningRef.current
        ) {
          wheelLockedRef.current = true;

          goNext();

          if (wheelTimerRef.current) {
            clearTimeout(wheelTimerRef.current);
          }

          wheelTimerRef.current = setTimeout(() => {
            wheelLockedRef.current = false;
          }, WHEEL_LOCK_DURATION);
        }

        return;
      }

      /*
       * UP
       */
      if (
        event.key === "ArrowUp" ||
        event.key === "PageUp"
      ) {
        /*
         * If we are inside the Footer/page scroll,
         * return to the cinematic slider.
         */
        if (window.scrollY > 0) {
          event.preventDefault();

          if (
            wheelLockedRef.current ||
            isTransitioningRef.current
          ) {
            return;
          }

          wheelLockedRef.current = true;

          goPrevious();

          if (wheelTimerRef.current) {
            clearTimeout(wheelTimerRef.current);
          }

          wheelTimerRef.current = setTimeout(() => {
            wheelLockedRef.current = false;
          }, WHEEL_LOCK_DURATION);

          return;
        }

        event.preventDefault();

        if (
          !wheelLockedRef.current &&
          !isTransitioningRef.current
        ) {
          wheelLockedRef.current = true;

          goPrevious();

          if (wheelTimerRef.current) {
            clearTimeout(wheelTimerRef.current);
          }

          wheelTimerRef.current = setTimeout(() => {
            wheelLockedRef.current = false;
          }, WHEEL_LOCK_DURATION);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [goNext, goPrevious, slides.length]);

  /*
   * Cleanup
   */
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }

      if (wheelTimerRef.current) {
        clearTimeout(wheelTimerRef.current);
      }
    };
  }, []);

  /*
   * Side navigation
   */
  const handlePointClick = (index: number) => {
    if (
      index === currentIndexRef.current ||
      isTransitioningRef.current
    ) {
      return;
    }

    /*
     * If the user is currently in the Footer,
     * return to the top before changing sections.
     */
    if (window.scrollY > 0) {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }

    wheelLockedRef.current = true;

    goToSlide(index);

    if (wheelTimerRef.current) {
      clearTimeout(wheelTimerRef.current);
    }

    wheelTimerRef.current = setTimeout(() => {
      wheelLockedRef.current = false;
    }, WHEEL_LOCK_DURATION);
  };

  return (
    <div
      className={`${styles.slider} ${isArabic ? styles.rtl : ""}`}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <div className={styles.viewport}>
        <div
          className={`${styles.track} ${
            isTransitioning
              ? styles.isTransitioning
              : ""
          }`}
          style={{
            transform: `translate3d(0, -${
              currentIndex * 100
            }%, 0)`,
          }}
        >
          {slides.map((slide, index) => {
            const offset =
              index - currentIndex;

            let position:
              | "previous"
              | "current"
              | "next";

            if (offset < 0) {
              position = "previous";
            } else if (offset > 0) {
              position = "next";
            } else {
              position = "current";
            }

            return (
              <section
                key={index}
                className={`${styles.slide} ${
                  index === currentIndex
                    ? styles.activeSlide
                    : ""
                }`}
                data-slide-position={position}
                style={
                  {
                    "--slide-offset": offset,
                  } as CSSProperties
                }
                aria-hidden={
                  index !== currentIndex
                }
              >
                <div className={styles.slideContent}>
                  {slide}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <nav
        className={styles.sideNavigation}
        aria-label={content.navigationLabel}
      >
        <div className={styles.points}>
          {slides.map((_, index) => {
          const title =
            slideTitles[index] ??
            `${content.sectionLabel} ${index + 1}`;

            const isActive =
              !isFooterVisible &&
              index === currentIndex;

            return (
              <button
                key={index}
                type="button"
                aria-label={`${content.goToLabel} ${title}`}
                aria-current={
                  isActive ? "true" : undefined
                }
                className={`${styles.point} ${
                  isActive ? styles.activePoint : ""
                }`}
                onClick={() =>
                  handlePointClick(index)
                }
              >
                <span className={styles.pointLine} />

                <span className={styles.pointTitle}>
                  {title}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}