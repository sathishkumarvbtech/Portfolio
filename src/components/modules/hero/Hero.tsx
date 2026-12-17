"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { PROFILE, SECTION_IDS } from "@/constants";
import { useIsMobile, usePrefersReducedMotion, useSinkOnNextSection } from "@/hooks";
import { scrollToSection, useTheme } from "@/utils";
import { PillButton } from "@/components/common";
import HeroRingCanvas from "./HeroRingCanvas";

export default function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [heroOnScreen, setHeroOnScreen] = useState(true);
  const isMobile = useIsMobile();
  const reducedMotion = usePrefersReducedMotion();
  const { theme } = useTheme();

  useSinkOnNextSection(stageRef, `#${SECTION_IDS.whyDoor}`, reducedMotion);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setHeroOnScreen(entry.isIntersecting);
      },
      { threshold: 0.02 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(stage, { opacity: 0 }, { opacity: 1, duration: 0.65 })
        .fromTo(
          ".hero-kicker",
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.5 },
          0.15
        )
        .fromTo(
          ".hero-title-line",
          { yPercent: 110 },
          { yPercent: 0, duration: 0.85, stagger: 0.12 },
          0.22
        )
        .fromTo(
          ".hero-cta-pill",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6 },
          0.48
        )
        .fromTo(
          ".hero-quote-block",
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.65 },
          0.54
        );
    }, stage);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id={SECTION_IDS.hero}
      ref={sectionRef}
      className="relative z-10 h-dvh min-h-160 w-full bg-surface overflow-hidden transition-colors duration-300"
      aria-label="Hero"
    >
      <div
        ref={stageRef}
        className="relative w-full h-full origin-center will-change-transform"
      >
        <HeroRingCanvas
          isActive={heroOnScreen}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          theme={theme}
        />

        <div className="hero-shade absolute inset-0 z-10 pointer-events-none" />

        <div
          className="absolute bottom-0 left-[52%] -translate-x-1/2 w-[56vw] max-w-170 h-[68vh] rounded-full bg-blue-mid/18 light:bg-blue-mid/12 blur-[110px] z-10 pointer-events-none"
          aria-hidden="true"
        />

        <div className="absolute bottom-[34vh] md:bottom-0 left-1/2 md:left-[56%] lg:left-[55%] -translate-x-1/2 z-20 pointer-events-none flex items-end justify-center h-[42vh] sm:h-[52vh] md:h-[64vh] lg:h-[84vh] 2xl:h-[88vh] w-auto">
          <Image
            src="/portrait.webp"
            alt="Sathishkumar V portrait"
            width={969}
            height={1428}
            priority
            unoptimized
            className="h-full w-auto max-w-none object-contain object-bottom select-none drop-shadow-[0_18px_40px_rgba(7,8,12,0.55)] light:drop-shadow-[0_18px_36px_rgba(10,11,15,0.22)]"
          />
        </div>

        <div
          className="absolute inset-x-0 bottom-0 h-[56vh] md:h-56 bg-linear-to-t from-surface via-surface/95 md:via-surface/72 to-transparent z-20 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-30 h-full max-w-360 2xl:max-w-400 mx-auto px-4 sm:px-8 lg:px-10 pt-20 sm:pt-24 pb-6 sm:pb-10 lg:pb-12 flex flex-col justify-end md:justify-between pointer-events-none">
          <div className="hidden md:block" />

          <div className="w-full flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-5 md:gap-6 lg:gap-8">
            <div className="max-w-full sm:max-w-md md:max-w-xs lg:max-w-lg xl:max-w-xl 2xl:max-w-2xl space-y-3 md:space-y-4 lg:space-y-5 pointer-events-auto">
              <div className="hero-kicker flex items-center gap-2.5 font-mono-label text-accent">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
                <span>
                  Hi, I&apos;m <span className="normal-case">{PROFILE.wordmark}</span>
                </span>
              </div>

              <h1 className="font-serif-display text-[clamp(2.1rem,4.6vw,4.5rem)] leading-[1.02] tracking-tight text-ink font-normal">
                <span className="block overflow-hidden pb-1">
                  <span className="hero-title-line block">{PROFILE.roleLine1}</span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <span className="hero-title-line block italic text-accent-bright">
                    {PROFILE.roleLine2}
                  </span>
                </span>
                <span className="hero-title-line block text-xl sm:text-2xl mt-1">| MERN &amp; Python Fast API</span>
              </h1>

              <div className="hero-cta-pill flex flex-wrap items-center gap-2 pt-0.5 md:pt-1">
                <PillButton
                  label="View Case Studies"
                  size="md"
                  arrowTone="ink"
                  onClick={() => scrollToSection(`#${SECTION_IDS.coreProjects}`, 0.06)}
                />
                <a href={PROFILE.resumePath} target="_blank" rel="noopener noreferrer"
                  className="rounded-full border border-current px-3 py-2 font-serif-display text-sm sm:text-lg hover:text-accent">
                  View Résumé
                </a>
              </div>
            </div>

            <div className="hero-quote-block max-w-full sm:max-w-sm md:max-w-64 lg:max-w-sm 2xl:max-w-md md:text-right space-y-2 md:space-y-3 pointer-events-auto">
              <p className="font-serif-display text-[15px] sm:text-lg lg:text-[21px] 2xl:text-2xl leading-[1.34] text-ink-muted">
                {PROFILE.quoteStart}
                <span className="text-ink-strong">{PROFILE.quoteHighlight1}</span>
                {PROFILE.quoteMid}
                <span className="text-ink-strong">{PROFILE.quoteHighlight2}</span>
              </p>
              <p className="font-script-sig text-[26px] sm:text-[34px] lg:text-[38px] 2xl:text-[44px] leading-none text-accent">
                {PROFILE.name}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
