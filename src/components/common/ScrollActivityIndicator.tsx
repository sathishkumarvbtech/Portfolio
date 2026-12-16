"use client";

import { useEffect, useState } from "react";
import { SCROLL_SECTIONS, SECTION_IDS } from "@/constants";
import { usePrefersReducedMotion } from "@/hooks";
import { getSectionScrollTop, scrollNextStep, scrollToSection } from "@/utils";

const RAIL_STEP_PX = 18;

/**
 * Editorial scroll activity indicator:
 * - Right-edge vertical section stack with a smoothly gliding active marker & live progress track
 * - Bottom floating scroll cue capsule with crisp SVG indicators & section progress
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
  const progressPct = (scrollProgress * 100).toFixed(1);

  return (
    <>
      {/* Right-edge vertical scroll stack with active-moving capsule */}
      <aside
        aria-label="Page scroll progress"
        className="fixed right-1.5 sm:right-3.5 top-1/2 -translate-y-1/2 z-110 flex flex-col items-center gap-2 pointer-events-auto"
      >
        <div className="flex flex-col items-center gap-2 px-1 py-2 rounded-full bg-nav-bg/90 backdrop-blur-xl border border-border-token shadow-[0_8px_28px_rgba(0,0,0,0.2)]">
          <div
            className="w-0.5 h-9 sm:h-11 rounded-full bg-ink-strong/15 overflow-hidden"
            aria-hidden="true"
          >
            <div className="w-full bg-accent rounded-full" style={{ height: `${progressPct}%` }} />
          </div>

          <div className="relative flex flex-col items-center">
            {/* Smoothly gliding active node ring */}
            <span
              aria-hidden="true"
              className="absolute top-0 left-1/2 w-3.5 h-[18px] rounded-full border border-accent/80 bg-accent/15 transition-transform duration-300 ease-out pointer-events-none"
              style={{ transform: `translate3d(-50%, ${activeIndex * RAIL_STEP_PX}px, 0)` }}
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
                    className={`hidden sm:block absolute right-6 px-2 py-0.5 rounded-full bg-nav-bg/95 border border-border-token font-mono-label text-[9px]! tracking-[0.14em]! whitespace-nowrap pointer-events-none transition-all duration-200 ${
                      isActive
                        ? "opacity-0 group-hover:opacity-100 text-accent"
                        : "opacity-0 group-hover:opacity-100 text-ink-strong"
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
                        : "w-1 h-1 bg-ink-strong/25 group-hover:bg-accent"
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
            className="w-6 h-6 rounded-full bg-nav-bg/90 backdrop-blur-md border border-border-token flex items-center justify-center text-accent shadow-sm cursor-pointer hover:border-accent transition-colors"
          >
            <svg
              className={`w-3 h-3 ${reducedMotion ? "" : "animate-bounce"}`}
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M8 3v9M4.5 8.5 8 12l3.5-3.5" />
            </svg>
          </button>
        )}
      </aside>

      {/* Bottom floating scroll activity capsule */}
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
          className="relative overflow-hidden inline-flex items-center gap-2 sm:gap-2.5 px-3.5 sm:px-4 py-1.5 rounded-full bg-nav-bg/92 backdrop-blur-xl border border-border-token text-ink-strong shadow-[0_10px_28px_rgba(0,0,0,0.24)] hover:border-accent transition-all cursor-pointer max-w-[calc(100vw-2.5rem)]"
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

          <span className="inline-flex items-center gap-1 font-mono-label text-[9.5px]! sm:text-[10.5px]! text-accent tabular-nums-display shrink-0">
            <span>
              {formattedIndex}/{totalCount}
            </span>
            <svg
              className="w-2.5 h-2.5"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M8 3v9M4.5 8.5 8 12l3.5-3.5" />
            </svg>
          </span>

          {/* Micro progress underline inside bottom capsule */}
          <span
            aria-hidden="true"
            className="absolute left-0 right-0 bottom-0 h-px bg-ink-strong/10 pointer-events-none"
          >
            <span className="block h-full bg-accent" style={{ width: `${progressPct}%` }} />
          </span>
        </button>
      </div>
    </>
  );
}
