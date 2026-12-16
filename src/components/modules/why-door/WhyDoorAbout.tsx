"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ABOUT_COPY,
  ABOUT_FACTS,
  PROFILE,
  SECTION_COLORS,
  SECTION_IDS,
  WHY_COUNTERS,
} from "@/constants";
import { usePrefersReducedMotion, useSinkOnNextSection } from "@/hooks";
import { CurvedSectionCap, SectionLabel } from "@/components/common";

gsap.registerPlugin(ScrollTrigger);

export default function WhyDoorAbout() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const counterNumsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const reducedMotion = usePrefersReducedMotion();

  useSinkOnNextSection(stageRef, `#${SECTION_IDS.work}`, reducedMotion);

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const mobile = window.innerWidth < 768;
      const counterValues = WHY_COUNTERS.map(() => ({ val: 0 }));

      const lines = gsap.utils.toArray<SVGPathElement>(".why-connector-line");
      lines.forEach((line) => {
        const len = line.getTotalLength ? line.getTotalLength() : 200;
        gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${window.innerHeight * 4.8}`,
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
        },
      });

      tl.fromTo(
        ".door-shell",
        {
          width: "100vw",
          height: "100vh",
          borderTopLeftRadius: "0px",
          borderTopRightRadius: "0px",
        },
        {
          width: mobile ? "240px" : "min(32vw, 390px)",
          height: mobile ? "310px" : "min(56vh, 510px)",
          borderTopLeftRadius: "999px",
          borderTopRightRadius: "999px",
          duration: 0.16,
          ease: "power2.inOut",
        },
        0
      )
        .fromTo(
          ".why-bg-word",
          { opacity: 0.25, scale: 1.08 },
          { opacity: 1, scale: 1, duration: 0.14, ease: "power2.out" },
          0.02
        )
        .fromTo(
          ".door-front-copy",
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.1, ease: "power2.out" },
          0.08
        )
        .fromTo(
          ".why-scroll-hint",
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.08 },
          0.1
        );

      lines.forEach((line) => {
        tl.to(line, { strokeDashoffset: 0, duration: 0.12, ease: "power2.out" }, 0.1);
      });

      tl.fromTo(
        ".why-counter-item",
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.09, stagger: 0.02 },
        0.09
      );

      WHY_COUNTERS.forEach((metric, idx) => {
        tl.to(
          counterValues[idx],
          {
            val: metric.target,
            duration: 0.09,
            ease: "power2.out",
            onUpdate: () => {
              const el = counterNumsRef.current[idx];
              if (!el) return;
              const v = counterValues[idx].val;
              el.textContent =
                metric.decimals > 0
                  ? `${v.toFixed(metric.decimals)}${metric.suffix}`
                  : `${Math.round(v)}${metric.suffix}`;
            },
          },
          0.08
        );
      });

      tl.to(
        [".why-counter-item", ".why-connector-svg", ".why-scroll-hint"],
        { opacity: 0, duration: 0.08 },
        0.28
      ).to(".door-front-copy", { opacity: 0, duration: 0.06 }, 0.3);

      tl.to(
        ".door-leaf-left",
        {
          rotateY: -82,
          filter: "brightness(0.45)",
          duration: 0.14,
          ease: "power2.inOut",
        },
        0.33
      )
        .to(
          ".door-leaf-right",
          {
            rotateY: 82,
            filter: "brightness(0.45)",
            duration: 0.14,
            ease: "power2.inOut",
          },
          0.33
        )
        .fromTo(
          ".about-interior",
          { opacity: 0, scale: 0.94 },
          { opacity: 1, scale: 1, duration: 0.16, ease: "power2.out" },
          0.35
        )
        .to(
          [".door-leaf-left", ".door-leaf-right"],
          { opacity: 0, duration: 0.08 },
          0.46
        )
        .to(
          ".door-shell",
          {
            width: "100vw",
            height: "100vh",
            borderTopLeftRadius: "0px",
            borderTopRightRadius: "0px",
            duration: 0.18,
            ease: "power2.inOut",
          },
          0.38
        );

      tl.to(".about-interior", { opacity: 0, scale: 0.96, duration: 0.08 }, 0.78)
        .to(
          ".door-shell",
          {
            width: mobile ? "240px" : "min(32vw, 390px)",
            height: mobile ? "310px" : "min(56vh, 510px)",
            borderTopLeftRadius: "999px",
            borderTopRightRadius: "999px",
            duration: 0.14,
            ease: "power2.inOut",
          },
          0.8
        )
        .to(
          [".door-leaf-left", ".door-leaf-right"],
          {
            opacity: 1,
            rotateY: 0,
            filter: "brightness(1)",
            duration: 0.12,
            ease: "power2.inOut",
          },
          0.86
        )
        .to(
          ".why-dark-exit-veil",
          { opacity: 0.92, duration: 0.1, ease: "power1.in" },
          0.9
        );
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <section
        id={SECTION_IDS.whyDoor}
        ref={sectionRef}
        className="relative z-20 w-full bg-blue-mid text-white-pure"
        aria-label="Why me and About"
      >
        <CurvedSectionCap fill={SECTION_COLORS.blueMid} />
        <div className="max-w-330 mx-auto px-5 sm:px-10 py-20 space-y-16">
          <div className="text-center space-y-4">
            <p className="font-mono-label text-blue-light">Why me</p>
            <h2 className="font-serif-display text-4xl sm:text-6xl">
              Code that earns real results
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6">
              {WHY_COUNTERS.map((c) => (
                <div key={c.id} className="p-5 rounded-2xl bg-blue-deep/60 border border-white/20">
                  <div className="font-serif-display tabular-nums-display text-4xl">
                    {c.decimals > 0 ? c.target.toFixed(c.decimals) : c.target}
                    {c.suffix}
                  </div>
                  <div className="font-mono-label text-white/80 mt-2">{c.caption}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white-text light:bg-white-pure text-black-ink p-6 sm:p-12 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
            <div className="md:col-span-5 flex flex-col items-center gap-3">
              <div className="w-64 sm:w-72 h-80 sm:h-96 rounded-t-full overflow-hidden bg-black-ink border border-black-ink/15 flex items-end justify-center">
                <Image
                  src="/portrait.webp"
                  alt="Sathishkumar V"
                  width={969}
                  height={1428}
                  unoptimized
                  className="h-[92%] w-auto object-contain object-bottom"
                />
              </div>
              <span className="font-mono-label text-black-ink/60">
                {PROFILE.name} · {PROFILE.location}
              </span>
            </div>
            <div className="md:col-span-7 space-y-6">
              <SectionLabel text={ABOUT_COPY.label} dotColor={SECTION_COLORS.blueDeep} />
              <h3 className="font-serif-display text-3xl sm:text-5xl leading-[1.08]">
                {ABOUT_COPY.statementStart}
                <span className="italic text-blue-deep">{ABOUT_COPY.statementHighlight}</span>
                {ABOUT_COPY.statementEnd}
              </h3>
              <p className="text-black-ink/80 text-base leading-relaxed">{ABOUT_COPY.paragraph}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 border-t border-black-ink/15">
                {ABOUT_FACTS.map((fact) => (
                  <div key={fact.label}>
                    <div className="font-mono-label text-black-ink/55">{fact.label}</div>
                    <div className="text-sm sm:text-base font-medium text-black-ink mt-1">
                      {fact.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id={SECTION_IDS.whyDoor}
      ref={sectionRef}
      className="relative z-20 w-full h-screen bg-blue-mid text-white-pure overflow-visible"
      aria-label="Why me and About"
    >
      <CurvedSectionCap fill={SECTION_COLORS.blueMid} />

      <div
        ref={stageRef}
        className="relative w-full h-full overflow-hidden flex items-center justify-center bg-linear-to-b from-blue-mid via-[#3d76c8] to-blue-deep origin-center will-change-transform"
      >
        <div className="grid-4col-overlay absolute inset-0 pointer-events-none" aria-hidden="true" />

        <div
          className="why-bg-word absolute inset-0 flex items-center justify-center pointer-events-none select-none"
          aria-hidden="true"
        >
          <span className="why-outline-text text-[34vw] sm:text-[28vw] leading-none tracking-tighter">
            WHY
          </span>
        </div>

        <svg
          className="why-connector-svg hidden md:block absolute inset-0 w-full h-full pointer-events-none z-10"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className="why-connector-line"
            d="M 270 215 L 470 215 L 545 275"
            fill="none"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth="1"
          />
          <path
            className="why-connector-line"
            d="M 1170 215 L 970 215 L 895 275"
            fill="none"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth="1"
          />
          <path
            className="why-connector-line"
            d="M 270 675 L 470 675 L 545 615"
            fill="none"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth="1"
          />
          <path
            className="why-connector-line"
            d="M 1170 675 L 970 675 L 895 615"
            fill="none"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth="1"
          />
        </svg>

        <div className="absolute inset-0 max-w-360 mx-auto pointer-events-none z-20 p-5 sm:p-10">
          {WHY_COUNTERS.map((metric, idx) => {
            const posClasses: Record<string, string> = {
              "top-left": "top-20 sm:top-24 left-5 sm:left-12 text-left",
              "top-right": "top-20 sm:top-24 right-5 sm:right-12 text-right",
              "bottom-left": "bottom-12 sm:bottom-20 left-5 sm:left-12 text-left",
              "bottom-right": "bottom-12 sm:bottom-20 right-5 sm:right-12 text-right",
            };
            return (
              <div
                key={metric.id}
                className={`why-counter-item absolute ${posClasses[metric.position]} opacity-0`}
              >
                <div className="font-serif-display tabular-nums-display text-3xl sm:text-5xl md:text-6xl leading-none text-white-pure">
                  <span
                    ref={(el) => {
                      counterNumsRef.current[idx] = el;
                    }}
                  >
                    0{metric.suffix}
                  </span>
                </div>
                <div className="font-mono-label text-white-text/85 mt-1.5 max-w-35 sm:max-w-47.5">
                  {metric.caption}
                </div>
              </div>
            );
          })}
        </div>

        <div
          className="door-shell relative z-30 overflow-hidden shadow-[0_30px_90px_rgba(7,8,12,0.48)] border border-white/25 bg-white-text light:bg-white-pure"
          style={{
            width: "100vw",
            height: "100vh",
            perspective: "1400px",
          }}
        >
          <div className="about-interior absolute inset-0 w-full h-full bg-white-text light:bg-white-pure text-black-ink flex items-center justify-center opacity-0 overflow-y-auto">
            <div className="w-full max-w-7xl mx-auto px-5 sm:px-10 pt-20 pb-8 md:py-10 grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 md:gap-12 items-center">
              <div className="md:col-span-5 flex flex-col items-center gap-2 sm:gap-3">
                <div className="w-36 h-44 sm:w-64 sm:h-80 md:w-80 md:h-105 rounded-t-full rounded-b-2xl overflow-hidden bg-linear-to-b from-blue-deep via-blue-mid to-black-ink border border-black-ink/15 shadow-xl flex items-end justify-center relative">
                  <Image
                    src="/portrait.webp"
                    alt="Sathishkumar V portrait inside arch"
                    width={969}
                    height={1428}
                    unoptimized
                    className="h-[92%] w-auto object-contain object-bottom select-none"
                  />
                </div>
                <span className="font-mono-label text-black-ink/60">
                  {PROFILE.name} · {PROFILE.location}
                </span>
              </div>

              <div className="md:col-span-7 space-y-3 sm:space-y-5">
                <SectionLabel
                  text={ABOUT_COPY.label}
                  dotColor={SECTION_COLORS.blueDeep}
                  lineColor={SECTION_COLORS.blackInk}
                  className="text-black-ink/75"
                />

                <h2 className="font-serif-display text-[clamp(1.6rem,3.2vw,2.9rem)] leading-[1.08] tracking-[-0.02em] text-black-ink">
                  {ABOUT_COPY.statementStart}
                  <span className="italic text-blue-deep">{ABOUT_COPY.statementHighlight}</span>
                  {ABOUT_COPY.statementEnd}
                </h2>

                <p className="text-xs sm:text-base text-black-ink/75 leading-[1.62] max-w-2xl">
                  {ABOUT_COPY.paragraph}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 sm:gap-x-6 gap-y-2.5 sm:gap-y-4 pt-3 border-t border-black-ink/15">
                  {ABOUT_FACTS.map((fact) => (
                    <div key={fact.label}>
                      <div className="font-mono-label text-black-ink/50">{fact.label}</div>
                      <div className="text-xs sm:text-sm font-medium text-black-ink mt-0.5 sm:mt-1">
                        {fact.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div
            className="absolute inset-0 flex pointer-events-none"
            style={{ transformStyle: "preserve-3d", perspective: "1200px" }}
          >
            <div className="door-leaf-left w-1/2 h-full bg-linear-to-b from-blue-mid via-[#356bc0] to-[#1e4689] border-r border-white/30 origin-left will-change-transform shadow-[inset_-12px_0_30px_rgba(7,8,12,0.22)]" />
            <div className="door-leaf-right w-1/2 h-full bg-linear-to-b from-blue-mid via-[#356bc0] to-[#1e4689] border-l border-white/30 origin-right will-change-transform shadow-[inset_12px_0_30px_rgba(7,8,12,0.22)]" />
          </div>

          <div className="door-front-copy absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none opacity-0">
            <span className="font-mono-label text-blue-light mb-4">Why me</span>
            <h2 className="font-serif-display text-3xl sm:text-4xl md:text-[42px] leading-[1.08] text-white-pure">
              Code that earns <span className="italic">real results</span>
            </h2>
            <p className="text-xs sm:text-sm text-white-text/85 max-w-65 mt-3 leading-relaxed">
              Four years engineering high-throughput React, Next.js, and MERN systems built for scale.
            </p>
            <p className="font-script-sig text-3xl sm:text-4xl text-blue-light mt-5">
              {PROFILE.name}
            </p>
          </div>
        </div>

        <div className="why-scroll-hint absolute bottom-6 left-1/2 -translate-x-1/2 z-40 font-mono-label text-white-text/80 opacity-0 pointer-events-none whitespace-nowrap">
          Scroll to open the door
        </div>

        <div
          className="why-dark-exit-veil absolute inset-0 bg-surface opacity-0 pointer-events-none z-50"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
