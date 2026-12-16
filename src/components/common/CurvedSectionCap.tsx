"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "@/hooks";

gsap.registerPlugin(ScrollTrigger);

interface CurvedSectionCapProps {
  fill: string;
}

/**
 * Wide, soft upward SVG arc (~26vh tall) filled with the rising section's colour.
 * Tucked inside the top edge until the section starts entering the viewport.
 */
export default function CurvedSectionCap({ fill }: CurvedSectionCapProps) {
  const capRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const cap = capRef.current;
    const parentSection = cap?.parentElement;
    if (!cap || !parentSection) return;

    let ctx: gsap.Context | null = null;
    const rafId = requestAnimationFrame(() => {
      ctx = gsap.context(() => {
        gsap.fromTo(
          cap,
          { yPercent: 100 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: {
              trigger: parentSection,
              start: "top bottom",
              end: "top 68%",
              scrub: true,
              invalidateOnRefresh: true,
              refreshPriority: -2,
            },
          }
        );
      }, cap);
    });

    return () => {
      cancelAnimationFrame(rafId);
      ctx?.revert();
    };
  }, [reducedMotion]);

  return (
    <div ref={capRef} className="curve-rise-cap" aria-hidden="true">
      <svg
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        <path
          d="M0,260 Q720,0 1440,260 L1440,260 L0,260 Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}
