"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CORE_PROJECTS, SECTION_IDS } from "@/constants";
import type { CoreProject } from "@/types";
import { useHorizontalSwipe, usePrefersReducedMotion, useSinkOnNextSection } from "@/hooks";
import { getScrubLag, scrollToY } from "@/utils";
import {
  CurvedSectionCap,
  PillButton,
  SectionLabel,
  VideoLightbox,
} from "@/components/common";
import BrowserMockWindow from "./BrowserMockWindow";

gsap.registerPlugin(ScrollTrigger);

export default function CoreProjects() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const projectRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const [activeProject, setActiveProject] = useState(0);
  const [activeBeat, setActiveBeat] = useState(0);
  const [previewProject, setPreviewProject] = useState<CoreProject | null>(null);

  const reducedMotion = usePrefersReducedMotion();

  useSinkOnNextSection(stageRef, `#${SECTION_IDS.skills}`, reducedMotion);

  const jumpToProject = (projectIndex: number) => {
    const st = scrollTriggerRef.current;
    if (!st) {
      setActiveProject(projectIndex);
      return;
    }
    const targetProgress = (projectIndex + 0.22) / CORE_PROJECTS.length;
    scrollToY(st.start + (st.end - st.start) * targetProgress, 0.65);
  };

  const swipeHandlers = useHorizontalSwipe({
    onSwipeLeft: () => jumpToProject(Math.min(CORE_PROJECTS.length - 1, activeProject + 1)),
    onSwipeRight: () => jumpToProject(Math.max(0, activeProject - 1)),
  });

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    const totalProjects = CORE_PROJECTS.length;

    const updateStage = (progress: number) => {
      const scaled = Math.min(progress * totalProjects, totalProjects - 0.0001);
      const pIdx = Math.floor(scaled);
      const localP = scaled - pIdx;
      const beatIdx = localP < 0.33 ? 0 : localP < 0.66 ? 1 : 2;

      setActiveProject((prev) => (prev === pIdx ? prev : pIdx));
      setActiveBeat((prev) => (prev === beatIdx ? prev : beatIdx));

      projectRefs.current.forEach((el, i) => {
        if (!el) return;
        if (i === pIdx) {
          const enterT = Math.min(1, localP / 0.14);
          const exitT = localP > 0.86 ? (localP - 0.86) / 0.14 : 0;
          const ty = (1 - enterT) * 48 - exitT * 48;
          const rotX = (1 - enterT) * 7 - exitT * 6;
          const op = enterT * (1 - exitT);

          el.style.opacity = String(op);
          el.style.transform = `perspective(1200px) translate3d(0, ${ty}px, 0) rotateX(${rotX}deg)`;
          el.style.pointerEvents = "auto";
        } else {
          el.style.opacity = "0";
          el.style.transform =
            i < pIdx
              ? "perspective(1200px) translate3d(0, -48px, 0) rotateX(-6deg)"
              : "perspective(1200px) translate3d(0, 48px, 0) rotateX(7deg)";
          el.style.pointerEvents = "none";
        }
      });
    };

    const ctx = gsap.context(() => {
      updateStage(0);

      scrollTriggerRef.current = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${window.innerHeight * (window.innerWidth < 768 ? 2.4 : 2.9)}`,
        pin: true,
        scrub: getScrubLag(),
        anticipatePin: 1,
        onUpdate: (self) => updateStage(self.progress),
      });
    }, section);

    return () => {
      scrollTriggerRef.current = null;
      ctx.revert();
    };
  }, [reducedMotion]);

  const currentProject = CORE_PROJECTS[activeProject] ?? CORE_PROJECTS[0];

  if (reducedMotion) {
    return (
      <section
        id={SECTION_IDS.coreProjects}
        ref={sectionRef}
        className="relative z-40 w-full bg-surface text-ink py-24 transition-colors duration-300"
        aria-label="Core projects"
      >
        <CurvedSectionCap fill="var(--surface-primary)" />
        <div className="max-w-340 mx-auto px-5 sm:px-10 space-y-20">
          <SectionLabel text="Core projects" />
          {CORE_PROJECTS.map((proj) => (
            <div
              key={proj.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
            >
              <div className="lg:col-span-6 order-2 lg:order-1 space-y-5">
                <div className="font-mono-label text-accent">{proj.kind}</div>
                <h3 className="font-serif-display text-5xl sm:text-7xl leading-none text-gradient-blue">
                  {proj.title}
                </h3>
                <p className="font-serif-display italic text-xl text-accent">{proj.hook}</p>
                <div className="space-y-3">
                  {proj.beats.map((b) => (
                    <div key={b.label}>
                      <div className="font-mono-label text-ink-muted">{b.label}</div>
                      <p className="text-[17px] text-ink/90 mt-1">{b.text}</p>
                    </div>
                  ))}
                </div>
                <div className="font-mono-label text-ink-muted">
                  {proj.stack.join(" · ")}
                </div>
              </div>
              <div className="lg:col-span-6 order-1 lg:order-2">
                <BrowserMockWindow project={proj} beatIndex={2} />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      id={SECTION_IDS.coreProjects}
      ref={sectionRef}
      className="relative z-40 w-full h-dvh bg-surface text-ink overflow-visible transition-colors duration-300"
      aria-label="Core projects"
    >
      <CurvedSectionCap fill="var(--surface-primary)" />

      <div
        ref={stageRef}
        className="relative w-full h-full overflow-hidden flex flex-col justify-between px-4 sm:px-8 lg:px-10 pt-24 sm:pt-20 lg:pt-24 pb-4 sm:pb-6 lg:pb-8 origin-center will-change-transform"
      >
        <div className="relative z-20 max-w-340 2xl:max-w-400 w-full mx-auto flex items-center justify-between gap-4 shrink-0">
          <div className="flex-1 max-w-md">
            <SectionLabel text="Core projects" />
          </div>
          <div className="font-serif-display tabular-nums-display text-2xl sm:text-4xl lg:text-5xl leading-none text-ink-strong">
            <span>{currentProject.index}</span>
            <span className="text-accent mx-1.5">/</span>
            <span className="text-ink-muted">03</span>
          </div>
        </div>

        <div
          className="relative z-20 flex-1 max-w-340 2xl:max-w-400 w-full mx-auto flex items-center my-1.5 sm:my-2 min-h-0 touch-pan-y"
          {...swipeHandlers}
        >
          {CORE_PROJECTS.map((proj, pIdx) => {
            const isCurrent = pIdx === activeProject;
            const beatToShow = isCurrent ? activeBeat : 0;
            const currentBeat = proj.beats[beatToShow];

            return (
              <div
                key={proj.id}
                ref={(el) => {
                  projectRefs.current[pIdx] = el;
                }}
                className="absolute inset-0 flex items-center will-change-transform"
              >
                <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-12 items-center">
                  <div className="lg:col-span-6 order-2 lg:order-1 space-y-2 sm:space-y-3.5 lg:space-y-4">
                    <div className="font-mono-label text-[10px]! sm:text-[11px]! text-accent">{proj.kind}</div>

                    <h3 className="font-serif-display text-[clamp(1.65rem,4.5vw,5.25rem)] leading-[0.95] tracking-[-0.025em] text-gradient-blue">
                      {proj.title}
                    </h3>

                    <p className="font-serif-display italic text-sm sm:text-xl lg:text-2xl text-accent leading-snug">
                      {proj.hook}
                    </p>

                    <div className="pt-0.5 space-y-1 sm:space-y-2.5 lg:space-y-3 min-h-16 sm:min-h-24 lg:min-h-27">
                      <div className="font-mono-label text-[10px]! sm:text-[11px]! text-ink-muted">
                        {currentBeat.label}
                      </div>
                      <p className="text-xs sm:text-base lg:text-[18px] leading-[1.52] sm:leading-[1.58] text-ink/95 transition-opacity duration-300 line-clamp-3 sm:line-clamp-none">
                        {currentBeat.text}
                      </p>

                      <div className="flex items-center gap-2 pt-0.5" aria-hidden="true">
                        {[0, 1, 2].map((b) => (
                          <span
                            key={b}
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                              b === beatToShow
                                ? "w-7 bg-accent"
                                : "w-1.5 bg-ink-strong/25"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="font-mono-label text-ink-muted leading-relaxed line-clamp-2 sm:line-clamp-none">
                      {proj.stack.join(" · ")}
                    </div>

                    <div className="pt-0.5">
                      <PillButton
                        label="Inspect live preview"
                        arrowTone="blue"
                        size="md"
                        onClick={() => setPreviewProject(proj)}
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-6 order-1 lg:order-2 relative">
                    <div
                      className="absolute -inset-6 rounded-3xl bg-blue-mid/25 blur-[64px] pointer-events-none"
                      aria-hidden="true"
                    />
                    <BrowserMockWindow project={proj} beatIndex={beatToShow} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="relative z-20 max-w-340 2xl:max-w-400 w-full mx-auto flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-8 lg:gap-10 pt-2 shrink-0">
          {CORE_PROJECTS.map((proj, idx) => {
            const isActive = idx === activeProject;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => jumpToProject(idx)}
                className={`inline-flex items-center gap-2 font-mono-label transition-colors cursor-pointer ${
                  isActive ? "text-ink-strong" : "text-ink-muted hover:text-ink"
                }`}
              >
                <span className={isActive ? "text-accent" : "text-ink-muted/70"}>
                  {proj.index}
                </span>
                <span>{proj.tabLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {previewProject && (
        <VideoLightbox
          kind={previewProject.kind}
          title={previewProject.title}
          videoSrc={previewProject.video}
          posterSrc={previewProject.poster}
          onClose={() => setPreviewProject(null)}
        />
      )}
    </section>
  );
}
