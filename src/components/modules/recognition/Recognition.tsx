"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CREDENTIALS_REGISTER,
  RECOGNITION_ACHIEVEMENTS,
  SECTION_IDS,
} from "@/constants";
import { usePrefersReducedMotion, useSinkOnNextSection } from "@/hooks";
import { getScrubLag } from "@/utils";
import { CurvedSectionCap, SectionLabel } from "@/components/common";

gsap.registerPlugin(ScrollTrigger);

export default function Recognition() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const numRef = useRef<HTMLSpanElement | null>(null);

  const [achIndex, setAchIndex] = useState(0);
  const [revealedRows, setRevealedRows] = useState(1);

  const reducedMotion = usePrefersReducedMotion();

  useSinkOnNextSection(stageRef, `#${SECTION_IDS.contact}`, reducedMotion);

  useEffect(() => {
    const targetObj = RECOGNITION_ACHIEVEMENTS[achIndex];
    const el = numRef.current;
    if (!targetObj || !el) return;

    if (reducedMotion) {
      el.textContent = `${targetObj.target}${targetObj.suffix}`;
      return;
    }

    const counter = { val: 0 };
    const tween = gsap.to(counter, {
      val: targetObj.target,
      duration: 0.55,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = `${Math.round(counter.val)}${targetObj.suffix}`;
      },
    });

    gsap.fromTo(
      el,
      { y: 26, opacity: 0.2 },
      { y: 0, opacity: 1, duration: 0.45, ease: "power3.out" }
    );

    return () => {
      tween.kill();
    };
  }, [achIndex, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    const totalAch = RECOGNITION_ACHIEVEMENTS.length;
    const totalCreds = CREDENTIALS_REGISTER.length;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${window.innerHeight * (window.innerWidth < 768 ? 1.9 : 2.3)}`,
        pin: true,
        scrub: getScrubLag(),
        anticipatePin: 1,
        onUpdate: (self) => {
          const nextAch = Math.min(totalAch - 1, Math.floor(self.progress * totalAch));
          const nextCredCount = Math.min(
            totalCreds,
            Math.max(1, Math.ceil(self.progress * totalCreds))
          );
          setAchIndex((prev) => (prev === nextAch ? prev : nextAch));
          setRevealedRows((prev) => (prev === nextCredCount ? prev : nextCredCount));
        },
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  const currentAch = RECOGNITION_ACHIEVEMENTS[achIndex] ?? RECOGNITION_ACHIEVEMENTS[0];
  const progressPct = ((achIndex + 1) / RECOGNITION_ACHIEVEMENTS.length) * 100;

  if (reducedMotion) {
    return (
      <section
        id={SECTION_IDS.recognition}
        ref={sectionRef}
        className="relative z-70 w-full bg-surface text-ink py-24 transition-colors duration-300"
        aria-label="Recognition"
      >
        <CurvedSectionCap fill="var(--surface-primary)" />
        <div className="max-w-340 mx-auto px-5 sm:px-10 space-y-12">
          <SectionLabel text="Recognition" />
          <h2 className="font-serif-display text-4xl sm:text-6xl">
            The numbers, and the paper
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-6 grid grid-cols-2 gap-6">
              {RECOGNITION_ACHIEVEMENTS.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-surface-elevated border border-border-token"
                >
                  <div className="font-serif-display tabular-nums-display text-5xl text-gradient-blue">
                    {item.target}
                    {item.suffix}
                  </div>
                  <div className="text-sm text-ink mt-2">{item.caption}</div>
                  <div className="font-mono-label text-ink-muted mt-1">{item.subline}</div>
                </div>
              ))}
            </div>
            <div className="lg:col-span-6 space-y-3">
              {CREDENTIALS_REGISTER.map((row) => (
                <div
                  key={row.number}
                  className="py-3 border-b border-border-token flex items-center justify-between gap-4 font-mono text-xs"
                >
                  <span className="text-accent">{row.number}</span>
                  <span className="flex-1 text-ink">{row.title}</span>
                  <span className="text-ink-muted">{row.issuer}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id={SECTION_IDS.recognition}
      ref={sectionRef}
      className="relative z-70 w-full h-dvh bg-surface text-ink overflow-visible transition-colors duration-300"
      aria-label="Recognition"
    >
      <CurvedSectionCap fill="var(--surface-primary)" />

      <div
        ref={stageRef}
        className="relative w-full h-full overflow-hidden flex flex-col justify-between px-4 sm:px-8 lg:px-10 pt-16 sm:pt-20 lg:pt-24 pb-4 sm:pb-6 lg:pb-10 origin-center will-change-transform"
      >
        <div className="relative z-20 max-w-340 2xl:max-w-400 w-full mx-auto space-y-1.5 sm:space-y-3">
          <SectionLabel text="Recognition" />
          <h2 className="font-serif-display text-[clamp(1.65rem,4.2vw,3.9rem)] leading-none text-ink-strong">
            The numbers, <span className="italic text-accent">and the paper</span>
          </h2>
        </div>

        <div className="relative z-20 flex-1 max-w-340 2xl:max-w-400 w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6 lg:gap-14 items-center min-h-0">
          <div className="lg:col-span-6 space-y-2 sm:space-y-4 lg:space-y-5">
            <div className="font-mono-label text-[10px]! sm:text-[11px]! tabular-nums-display text-accent">
              {currentAch.index} · Achievements
            </div>

            <div className="overflow-visible py-0.5 sm:py-1">
              <span
                ref={numRef}
                className="font-serif-display tabular-nums-display block text-[8.5vh] sm:text-[13vh] lg:text-[21vh] leading-[1.04] pt-1 tracking-tight text-gradient-blue"
              >
                {currentAch.target}
                {currentAch.suffix}
              </span>
            </div>

            <div className="space-y-1 sm:space-y-2 max-w-md">
              <div className="font-serif-display text-lg sm:text-2xl lg:text-3xl text-ink-strong">
                {currentAch.caption}
              </div>
              <div className="font-mono-label text-[9.5px]! sm:text-[11px]! text-ink-muted line-clamp-1 sm:line-clamp-none">
                {currentAch.subline}
              </div>
            </div>

            <div className="w-full max-w-sm h-1 rounded-full bg-ink-strong/10 overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-1.5 sm:space-y-3 lg:space-y-4">
            <div className="flex items-center justify-between font-mono-label text-[10px]! sm:text-[11px]! text-ink-muted">
              <span>Skills, Credentials &amp; Services</span>
              <span className="text-accent tabular-nums-display">
                {revealedRows} / {CREDENTIALS_REGISTER.length}
              </span>
            </div>

            <div className="divide-y divide-transparent">
              {CREDENTIALS_REGISTER.map((row, idx) => {
                const isRevealed = idx < revealedRows;
                const isNewest = idx === revealedRows - 1;
                return (
                  <div
                    key={row.number}
                    className={`relative py-1.5 sm:py-2 lg:py-3 transition-all duration-400 ${
                      isRevealed ? "opacity-100 translate-y-0" : "opacity-20 translate-y-2"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2 sm:gap-3 font-mono text-[10px] sm:text-xs">
                      <span
                        className={`w-6 sm:w-7 shrink-0 tabular-nums-display ${
                          isNewest ? "text-accent" : "text-ink-muted"
                        }`}
                      >
                        {row.number}
                      </span>
                      <span
                        className={`flex-1 font-medium tracking-wide truncate sm:whitespace-normal ${
                          isNewest ? "text-accent" : "text-ink"
                        }`}
                      >
                        {row.title}
                      </span>
                      <span
                        className={`text-right hidden sm:inline ${
                          isNewest ? "text-accent-bright" : "text-ink-muted"
                        }`}
                      >
                        {row.issuer}
                      </span>
                    </div>

                    <div
                      className={`mt-1 sm:mt-1.5 lg:mt-2 h-px transition-all duration-500 origin-left ${
                        isNewest ? "bg-accent/70" : "bg-border-token"
                      }`}
                      style={{
                        transform: isRevealed ? "scaleX(1)" : "scaleX(0)",
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
