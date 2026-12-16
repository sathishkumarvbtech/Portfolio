"use client";

import { useEffect, useState } from "react";
import { SCROLL_SECTIONS, SECTION_IDS } from "@/constants";
import { usePrefersReducedMotion } from "@/hooks";
import { getSectionScrollTop, scrollNextStep, scrollToSection } from "@/utils";

/**
 * Persistent mobile-friendly scroll activity indicator:
 * - Right-edge vertical scroll progress rail with clickable section dots
 * - Bottom floating scroll cue pill showing current activity & downward prompt
 */
export default function ScrollActivityIndicator() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollProgress(progress);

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

  const currentSection = SCROLL_SECTIONS[activeIndex] ?? SCROLL_SECTIONS[0];
  const isAtEnd = currentSection.id === SECTION_IDS.contact || scrollProgress >= 0.96;
  const formattedIndex = String(activeIndex + 1).padStart(2, "0");
  const totalCount = String(SCROLL_SECTIONS.length).padStart(2, "0");

  return (
    <>
      {/* Right-edge scroll progress rail + section dots */}
      <aside
        aria-label="Page scroll progress"
        className="fixed right-1.5 sm:right-3.5 top-1/2 -translate-y-1/2 z-110 flex flex-col items-center gap-2 pointer-events-auto"
      >
        <div className="flex flex-col items-center gap-1.5 px-1 py-2 rounded-full bg-nav-bg/85 backdrop-blur-xl border border-border-token shadow-[0_8px_24px_rgba(0,0,0,0.18)]">
          <div
            className="w-0.5 h-10 sm:h-12 rounded-full bg-ink-strong/15 overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="w-full bg-accent rounded-full transition-[height] duration-150"
              style={{ height: `${Math.round(scrollProgress * 100)}%` }}
            />
          </div>

          <div className="flex flex-col items-center gap-1.5 py-0.5">
            {SCROLL_SECTIONS.map((sec, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.sectionSelector, sec.progressOffset)}
                  aria-label={`Jump to ${sec.label}`}
                  title={sec.label}
                  className="group relative flex items-center justify-center w-3.5 h-3.5 cursor-pointer"
                >
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      isActive
                        ? "w-2 h-2 bg-accent shadow-[0_0_8px_var(--accent-blue)]"
                        : idx < activeIndex
                        ? "w-1.5 h-1.5 bg-ink-strong/55 group-hover:bg-accent"
                        : "w-1.5 h-1.5 bg-ink-strong/25 group-hover:bg-accent"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {!isAtEnd && (
          <button
            type="button"
            onClick={() => scrollNextStep()}
            aria-label="Scroll down"
            className={`w-5 h-5 rounded-full bg-nav-bg/85 backdrop-blur-md border border-border-token flex items-center justify-center text-[10px] text-accent shadow-sm cursor-pointer hover:border-accent transition-colors ${
              reducedMotion ? "" : "animate-bounce"
            }`}
          >
            ↓
          </button>
        )}
      </aside>

      {/* Bottom floating scroll activity cue pill */}
      <div
        className={`fixed bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-110 transition-all duration-300 ${
          isAtEnd
            ? "opacity-0 translate-y-3 pointer-events-none"
            : "opacity-100 translate-y-0 pointer-events-auto"
        }`}
      >
        <button
          type="button"
          onClick={() => scrollNextStep()}
          aria-label={`${currentSection.scrollHint} (${formattedIndex} of ${totalCount})`}
          className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-nav-bg/90 backdrop-blur-xl border border-border-token text-ink-strong shadow-[0_10px_28px_rgba(0,0,0,0.24)] hover:border-accent transition-all cursor-pointer max-w-[calc(100vw-2.5rem)]"
        >
          <span
            className="inline-flex items-center justify-center w-3.5 h-5 rounded-full border border-accent/70 p-0.5 shrink-0"
            aria-hidden="true"
          >
            <span
              className={`w-1 h-1.5 rounded-full bg-accent ${
                reducedMotion ? "" : "animate-bounce"
              }`}
            />
          </span>

          <span className="font-mono-label text-[9.5px]! sm:text-[10.5px]! tracking-[0.14em]! sm:tracking-[0.18em]! text-ink-strong truncate">
            {currentSection.scrollHint}
          </span>

          <span
            className="font-mono-label text-[9.5px]! sm:text-[10.5px]! text-accent tabular-nums-display shrink-0"
            aria-hidden="true"
          >
            {formattedIndex}/{totalCount} ↓
          </span>
        </button>
      </div>
    </>
  );
}
