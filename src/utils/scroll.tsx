"use client";

import { useEffect, useState, createContext, useContext } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

let lenisInstanceRef: Lenis | null = null;

const ScrollContext = createContext<Lenis | null>(null);

const SMOOTH_EASE = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

export function ScrollProvider({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      ScrollTrigger.refresh();
      return;
    }

    const instance = new Lenis({
      lerp: 0.14,
      easing: SMOOTH_EASE,
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.45,
      touchMultiplier: 1.8,
    });

    lenisInstanceRef = instance;
    queueMicrotask(() => {
      setLenis(instance);
    });

    // Wire Lenis directly into GSAP ScrollTrigger + gsap.ticker
    instance.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      instance.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      instance.off("scroll", ScrollTrigger.update);
      instance.destroy();
      lenisInstanceRef = null;
      setLenis(null);
    };
  }, []);

  return <ScrollContext.Provider value={lenis}>{children}</ScrollContext.Provider>;
}

/**
 * Scroll smoothly via Lenis (or native fallback under reduced motion) to an exact Y offset.
 */
export function scrollToY(destinationY: number, duration = 0.8) {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clampedY = Math.max(0, Math.round(destinationY));

  if (prefersReducedMotion) {
    window.scrollTo({ top: clampedY, behavior: "auto" });
    return;
  }

  if (lenisInstanceRef) {
    lenisInstanceRef.scrollTo(clampedY, { duration, easing: SMOOTH_EASE });
  } else {
    window.scrollTo({ top: clampedY, behavior: "smooth" });
  }
}

/**
 * Jump directly to a section or a specific progress offset inside its PINNED ScrollTrigger.
 * Matches `st.pin === targetEl` specifically so curved-cap or sink triggers are never matched by mistake.
 */
export function scrollToSection(sectionSelector: string, progressOffset = 0) {
  const targetEl = document.querySelector(sectionSelector) as HTMLElement | null;
  if (!targetEl) return;

  const triggers = ScrollTrigger.getAll();
  const pinnedTrigger = triggers.find((st) => st.pin === targetEl);

  let destinationY = targetEl.getBoundingClientRect().top + window.scrollY;
  if (
    pinnedTrigger &&
    typeof pinnedTrigger.start === "number" &&
    typeof pinnedTrigger.end === "number"
  ) {
    destinationY =
      pinnedTrigger.start + (pinnedTrigger.end - pinnedTrigger.start) * progressOffset;
  }

  scrollToY(destinationY, 0.85);
}

export function scrollToTop() {
  scrollToY(0, 0.9);
}

/**
 * Scroll down smoothly by a fraction of the viewport height (clamped to page max).
 */
export function scrollNextStep(viewportRatio = 0.78) {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const nextY = Math.min(maxScroll, window.scrollY + window.innerHeight * viewportRatio);
  scrollToY(nextY, 0.6);
}

/**
 * Resolve the document top Y of a section, accounting for GSAP's `.pin-spacer` wrapper.
 */
export function getSectionScrollTop(sectionSelector: string): number | null {
  const el = document.querySelector(sectionSelector) as HTMLElement | null;
  if (!el) return null;
  const spacer = el.closest(".pin-spacer") as HTMLElement | null;
  const target = spacer ?? el;
  return target.getBoundingClientRect().top + window.scrollY;
}

export function getScrubLag(): number {
  if (typeof window === "undefined") return 0.2;
  return window.matchMedia("(pointer: coarse)").matches ? 0.08 : 0.2;
}

export function useLenis() {
  return useContext(ScrollContext);
}
