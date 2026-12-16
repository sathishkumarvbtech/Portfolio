"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { JOURNEY_MILESTONES, SECTION_COLORS, SECTION_IDS } from "@/constants";
import { usePrefersReducedMotion, useSinkOnNextSection } from "@/hooks";
import { CurvedSectionCap, SectionLabel } from "@/components/common";

gsap.registerPlugin(ScrollTrigger);

const START_YEAR = 2017;
const END_YEAR = 2027;
const TOTAL_SPAN = END_YEAR - START_YEAR;
const roundCoord = (value: number) => Math.round(value * 100) / 100;

export default function JourneyDial() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const handRef = useRef<SVGGElement | null>(null);
  const arcRef = useRef<SVGCircleElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const reducedMotion = usePrefersReducedMotion();

  useSinkOnNextSection(stageRef, `#${SECTION_IDS.recognition}`, reducedMotion);

  const radius = 175;
  const circumference = roundCoord(2 * Math.PI * radius);

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    const totalMilestones = JOURNEY_MILESTONES.length;

    const updateDial = (progress: number) => {
      const floatIdx = progress * (totalMilestones - 1);
      const low = Math.floor(floatIdx);
      const high = Math.min(totalMilestones - 1, low + 1);
      const frac = floatIdx - low;

      const nearest = Math.round(floatIdx);
      setActiveIndex((prev) => (prev === nearest ? prev : nearest));

      const yearLow = JOURNEY_MILESTONES[low].yearMarker;
      const yearHigh = JOURNEY_MILESTONES[high].yearMarker;
      const interpolatedYear = yearLow + (yearHigh - yearLow) * frac;
      const yearProgress = (interpolatedYear - START_YEAR) / TOTAL_SPAN;

      const angleDeg = yearProgress * 330;
      if (handRef.current) {
        handRef.current.style.transform = `rotate(${angleDeg}deg)`;
      }
      if (arcRef.current) {
        const dashOffset = circumference * (1 - angleDeg / 360);
        arcRef.current.style.strokeDashoffset = String(dashOffset);
      }
    };

    const ctx = gsap.context(() => {
      updateDial(0);

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${window.innerHeight * 3.6}`,
        pin: true,
        scrub: 0.5,
        anticipatePin: 1,
        onUpdate: (self) => updateDial(self.progress),
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion, circumference]);

  const current = JOURNEY_MILESTONES[activeIndex] ?? JOURNEY_MILESTONES[0];
  const years = Array.from({ length: TOTAL_SPAN + 1 }, (_, i) => START_YEAR + i);

  if (reducedMotion) {
    return (
      <section
        id={SECTION_IDS.journey}
        ref={sectionRef}
        className="relative z-60 w-full bg-blue-mid text-white-pure py-24"
        aria-label="Journey"
      >
        <CurvedSectionCap fill={SECTION_COLORS.blueMid} />
        <div className="max-w-340 mx-auto px-5 sm:px-10 space-y-10">
          <SectionLabel
            text="Journey"
            dotColor={SECTION_COLORS.blackInk}
            lineColor={SECTION_COLORS.whitePure}
          />
          <h2 className="font-serif-display text-4xl sm:text-6xl">
            Education and <span className="italic text-white-pure">experience</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {JOURNEY_MILESTONES.map((m) => (
              <div
                key={m.id}
                className="p-6 rounded-2xl bg-blue-deep/65 border border-white/20 space-y-2"
              >
                <div className="font-mono-label text-blue-light">{m.period}</div>
                <h3 className="font-serif-display text-3xl text-white-pure">{m.title}</h3>
                <div className="font-mono-label text-white-text/80">{m.place}</div>
                <p className="text-sm text-white-text/90 pt-1">{m.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id={SECTION_IDS.journey}
      ref={sectionRef}
      className="relative z-60 w-full h-screen bg-blue-mid text-white-pure overflow-visible"
      aria-label="Journey"
    >
      <CurvedSectionCap fill={SECTION_COLORS.blueMid} />

      <div
        ref={stageRef}
        className="relative w-full h-full overflow-hidden flex flex-col justify-between px-5 sm:px-10 pt-24 pb-10 bg-linear-to-b from-blue-mid to-blue-deep origin-center will-change-transform"
      >
        <div className="relative z-20 max-w-340 w-full mx-auto space-y-3">
          <SectionLabel
            text="Journey"
            dotColor={SECTION_COLORS.blackInk}
            lineColor={SECTION_COLORS.whitePure}
            className="text-white-pure/85"
          />
          <h2 className="font-serif-display text-[clamp(2.2rem,4.4vw,3.75rem)] leading-none text-black-ink">
            Education and <span className="italic text-white-pure">experience</span>
          </h2>
        </div>

        <div className="relative z-20 flex-1 max-w-340 w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative w-67.5 h-67.5 sm:w-97.5 sm:h-97.5 md:w-110 md:h-110">
              <svg viewBox="0 0 460 460" className="w-full h-full overflow-visible">
                <circle
                  cx="230"
                  cy="230"
                  r={radius}
                  fill="none"
                  stroke="rgba(10, 11, 15, 0.2)"
                  strokeWidth="3"
                />

                <circle
                  ref={arcRef}
                  cx="230"
                  cy="230"
                  r={radius}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference}
                  transform="rotate(-90 230 230)"
                />

                {years.map((yr, idx) => {
                  const angleDeg = (idx / TOTAL_SPAN) * 330 - 90;
                  const rad = (angleDeg * Math.PI) / 180;
                  const x1 = roundCoord(230 + Math.cos(rad) * (radius - 8));
                  const y1 = roundCoord(230 + Math.sin(rad) * (radius - 8));
                  const x2 = roundCoord(230 + Math.cos(rad) * (radius + 8));
                  const y2 = roundCoord(230 + Math.sin(rad) * (radius + 8));
                  const lx = roundCoord(230 + Math.cos(rad) * (radius + 28));
                  const ly = roundCoord(230 + Math.sin(rad) * (radius + 28));
                  const label = yr === END_YEAR ? "NEXT" : String(yr);

                  return (
                    <g key={yr}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="rgba(255,255,255,0.75)"
                        strokeWidth="1.5"
                      />
                      <text
                        x={lx}
                        y={ly}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="rgba(255,255,255,0.85)"
                        fontSize="10"
                        fontFamily="Space Mono, monospace"
                        letterSpacing="0.08em"
                      >
                        {label}
                      </text>

                      {idx < TOTAL_SPAN &&
                        [0.25, 0.5, 0.75].map((q) => {
                          const qDeg = ((idx + q) / TOTAL_SPAN) * 330 - 90;
                          const qRad = (qDeg * Math.PI) / 180;
                          const qx1 = roundCoord(230 + Math.cos(qRad) * (radius - 3));
                          const qy1 = roundCoord(230 + Math.sin(qRad) * (radius - 3));
                          const qx2 = roundCoord(230 + Math.cos(qRad) * (radius + 3));
                          const qy2 = roundCoord(230 + Math.sin(qRad) * (radius + 3));
                          return (
                            <line
                              key={q}
                              x1={qx1}
                              y1={qy1}
                              x2={qx2}
                              y2={qy2}
                              stroke="rgba(10,11,15,0.28)"
                              strokeWidth="1"
                            />
                          );
                        })}
                    </g>
                  );
                })}

                <g ref={handRef} style={{ transformOrigin: "230px 230px" }}>
                  <line
                    x1="230"
                    y1="230"
                    x2="230"
                    y2={230 - radius + 14}
                    stroke="#0a0b0f"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <circle cx="230" cy="230" r="7" fill="#0a0b0f" />
                </g>
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="font-serif-display tabular-nums-display text-5xl sm:text-7xl leading-none text-white-pure drop-shadow-sm">
                  {current.displayYear}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5 max-w-xl mx-auto lg:mx-0">
            <div className="font-mono-label text-blue-light">{current.period}</div>

            <h3 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl leading-[1.04] text-white-pure transition-all duration-300">
              {current.title}
            </h3>

            <div className="font-mono-label text-black-ink bg-white-pure/90 inline-block px-3 py-1.5 rounded-full">
              {current.place}
            </div>

            <p className="text-base sm:text-lg text-white-text/95 leading-[1.6] pt-1">
              {current.summary}
            </p>

            <div className="flex items-center gap-2 pt-3" aria-hidden="true">
              {JOURNEY_MILESTONES.map((m, idx) => (
                <span
                  key={m.id}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeIndex ? "w-8 bg-white-pure" : "w-2 bg-black-ink/30"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
