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
        end: () => `+=${window.innerHeight * 3.4}`,
        pin: true,
        scrub: 0.4,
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
      className="relative z-70 w-full h-screen bg-surface text-ink overflow-visible transition-colors duration-300"
      aria-label="Recognition"
    >
      <CurvedSectionCap fill="var(--surface-primary)" />

      <div
        ref={stageRef}
        className="relative w-full h-full overflow-hidden flex flex-col justify-between px-5 sm:px-10 pt-24 pb-10 origin-center will-change-transform"
      >
        <div className="relative z-20 max-w-340 w-full mx-auto space-y-3">
          <SectionLabel text="Recognition" />
          <h2 className="font-serif-display text-[clamp(2rem,4.4vw,3.75rem)] leading-none text-ink-strong">
            The numbers, <span className="italic text-accent">and the paper</span>
          </h2>
        </div>

        <div className="relative z-20 flex-1 max-w-340 w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="font-mono-label tabular-nums-display text-accent">
              {currentAch.index} · Achievements
            </div>

            <div className="overflow-hidden">
              <span
                ref={numRef}
                className="font-serif-display tabular-nums-display block text-[14vh] sm:text-[22vh] lg:text-[26vh] leading-[0.88] tracking-tight text-gradient-blue"
              >
                {currentAch.target}
                {currentAch.suffix}
              </span>
            </div>

            <div className="space-y-2 max-w-md">
              <div className="font-serif-display text-2xl sm:text-3xl text-ink-strong">
                {currentAch.caption}
              </div>
              <div className="font-mono-label text-ink-muted">{currentAch.subline}</div>
            </div>

            <div className="w-full max-w-sm h-1 rounded-full bg-ink-strong/10 overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between font-mono-label text-ink-muted">
              <span>Credentials & Core Engineering</span>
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
                    className={`relative py-2.5 sm:py-3 transition-all duration-400 ${
                      isRevealed ? "opacity-100 translate-y-0" : "opacity-20 translate-y-2"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3 font-mono text-[11px] sm:text-xs">
                      <span
                        className={`w-7 shrink-0 tabular-nums-display ${
                          isNewest ? "text-accent" : "text-ink-muted"
                        }`}
                      >
                        {row.number}
                      </span>
                      <span
                        className={`flex-1 font-medium tracking-wide ${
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
                      className={`mt-2 h-px transition-all duration-500 origin-left ${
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
