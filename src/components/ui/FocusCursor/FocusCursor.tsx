"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function FocusCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const dot = dotRef.current;

    if (!cursor || !dot) return;

    const moveX = gsap.quickTo(cursor, "x", {
      duration: 0.28,
      ease: "power3.out",
    });

    const moveY = gsap.quickTo(cursor, "y", {
      duration: 0.28,
      ease: "power3.out",
    });

    const dotX = gsap.quickTo(dot, "x", {
      duration: 0.12,
      ease: "power2.out",
    });

    const dotY = gsap.quickTo(dot, "y", {
      duration: 0.12,
      ease: "power2.out",
    });

    const handleMouseMove = (event: MouseEvent) => {
      moveX(event.clientX);
      moveY(event.clientY);

      dotX(event.clientX);
      dotY(event.clientY);
    };

    const handleMouseEnter = () => {
      gsap.to(cursor, {
        opacity: 1,
        duration: 0.25,
      });

      gsap.to(dot, {
        opacity: 1,
        duration: 0.25,
      });
    };

    const handleMouseLeave = () => {
      gsap.to(cursor, {
        opacity: 0,
        duration: 0.2,
      });

      gsap.to(dot, {
        opacity: 0,
        duration: 0.2,
      });
    };

    const handleInteractiveEnter = () => {
      gsap.to(cursor, {
        width: 42,
        height: 42,
        duration: 0.35,
        ease: "power3.out",
      });

      gsap.to(dot, {
        scale: 1.5,
        duration: 0.25,
        ease: "power2.out",
      });
    };

    const handleInteractiveLeave = () => {
      gsap.to(cursor, {
        width: 26,
        height: 26,
        duration: 0.35,
        ease: "power3.out",
      });

      gsap.to(dot, {
        scale: 1,
        duration: 0.25,
        ease: "power2.out",
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    document.documentElement.addEventListener(
      "mouseenter",
      handleMouseEnter
    );
    document.documentElement.addEventListener(
      "mouseleave",
      handleMouseLeave
    );

    const interactiveElements = document.querySelectorAll(
      "a, button, [role='button'], input, textarea, select"
    );

    interactiveElements.forEach((element) => {
      element.addEventListener("mouseenter", handleInteractiveEnter);
      element.addEventListener("mouseleave", handleInteractiveLeave);
    });

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);

      document.documentElement.removeEventListener(
        "mouseenter",
        handleMouseEnter
      );

      document.documentElement.removeEventListener(
        "mouseleave",
        handleMouseLeave
      );

      interactiveElements.forEach((element) => {
        element.removeEventListener("mouseenter", handleInteractiveEnter);
        element.removeEventListener("mouseleave", handleInteractiveLeave);
      });
    };
  }, []);

  return (
    <>
      <div ref={cursorRef} className="lens-cursor" aria-hidden="true" />

      <div ref={dotRef} className="lens-cursor-dot" aria-hidden="true" />
    </>
  );
}