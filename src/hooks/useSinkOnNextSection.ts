"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Sinks and darkens the inner stage of a section (scale 0.92 + darkens)
 * strictly while the next section rises over it.
 */
export function useSinkOnNextSection(
  stageRef: React.RefObject<HTMLElement | null>,
  nextSectionSelector: string,
  reducedMotion: boolean
) {
  useEffect(() => {
    if (reducedMotion) return;
    const stage = stageRef.current;
    if (!stage) return;

    const nextEl = document.querySelector(nextSectionSelector);
    if (!nextEl) return;

    let ctx: gsap.Context | null = null;
    const rafId = requestAnimationFrame(() => {
      ctx = gsap.context(() => {
        gsap.fromTo(
          stage,
          { scale: 1, filter: "brightness(1)", borderRadius: "0px" },
          {
            scale: 0.95,
            filter: "brightness(0.45)",
            borderRadius: "24px",
            ease: "none",
            immediateRender: false,
            scrollTrigger: {
              trigger: nextEl,
              start: "top bottom",
              end: "top 15%",
              scrub: true,
              invalidateOnRefresh: true,
              refreshPriority: -2,
            },
          }
        );
      }, stage);
    });

    return () => {
      cancelAnimationFrame(rafId);
      ctx?.revert();
    };
  }, [stageRef, nextSectionSelector, reducedMotion]);
}
