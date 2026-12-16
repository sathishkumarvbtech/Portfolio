"use client";

import { useEffect, useState } from "react";
import { SCROLL_SECTIONS } from "@/constants";
import { getSectionScrollTop, scrollToSection } from "@/utils";

const DOT_STEP_PX = 18;

/**
 * Minimal vertical dot scroll indicator with a smoothly moving active ring.
 */
export default function ScrollActivityIndicator() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const probeY = window.scrollY + window.innerHeight * 0.35;
      let currentIdx = 0;
      for (let i = 0; i < SCROLL_SECTIONS.length; i++) {
        const top = getSectionScrollTop(SCROLL_SECTIONS[i].sectionSelector);
        if (top !== null && probeY >= top) {
          currentIdx = i;
        }
      }
      setActiveIndex((prev) => (prev === currentIdx ? prev : currentIdx));
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <aside
      aria-label="Section scroll indicator"
      className="fixed right-2 sm:right-3.5 top-1/2 -translate-y-1/2 z-110 pointer-events-auto"
    >
      <div className="relative flex flex-col items-center px-1 py-2 rounded-full bg-nav-bg/85 backdrop-blur-xl border border-border-token shadow-[0_8px_24px_rgba(0,0,0,0.18)]">
        {/* Moving active dot ring */}
        <span
          aria-hidden="true"
          className="absolute top-2 left-1/2 w-3.5 h-[18px] rounded-full border border-accent/85 bg-accent/15 transition-transform duration-300 ease-out pointer-events-none"
          style={{ transform: `translate3d(-50%, ${activeIndex * DOT_STEP_PX}px, 0)` }}
        />

        {SCROLL_SECTIONS.map((sec, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => scrollToSection(sec.sectionSelector, sec.progressOffset)}
              aria-label={`Jump to ${sec.label}`}
              className="group relative flex items-center justify-center w-4 h-[18px] cursor-pointer"
            >
              <span
                className={`hidden sm:block absolute right-6 px-2 py-0.5 rounded-full bg-nav-bg/95 border border-border-token font-mono-label text-[9px]! tracking-[0.14em]! whitespace-nowrap pointer-events-none transition-opacity duration-200 opacity-0 group-hover:opacity-100 ${
                  isActive ? "text-accent" : "text-ink-strong"
                }`}
              >
                {sec.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? "w-1.5 h-1.5 bg-accent shadow-[0_0_8px_var(--accent-blue)]"
                    : idx < activeIndex
                    ? "w-1 h-1 bg-ink-strong/60 group-hover:bg-accent"
                    : "w-1 h-1 bg-ink-strong/28 group-hover:bg-accent"
                }`}
              />
            </button>
          );
        })}
      </div>
    </aside>
  );
}
