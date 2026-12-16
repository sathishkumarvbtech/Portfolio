"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SECTION_IDS, WORK_FILMS } from "@/constants";
import type { WorkFilm } from "@/types";
import { useHorizontalSwipe, useIsMobile, usePrefersReducedMotion, useSinkOnNextSection } from "@/hooks";
import { getScrubLag, scrollToY } from "@/utils";
import { CurvedSectionCap, SectionLabel, VideoLightbox } from "@/components/common";

gsap.registerPlugin(ScrollTrigger);

export default function WorkStudio() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxFilm, setLightboxFilm] = useState<WorkFilm | null>(null);

  const reducedMotion = usePrefersReducedMotion();
  const isMobile = useIsMobile();

  useSinkOnNextSection(stageRef, `#${SECTION_IDS.coreProjects}`, reducedMotion);

  useEffect(() => {
    if (reducedMotion) return;
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (Math.abs(idx - activeIndex) <= 1) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [activeIndex, reducedMotion]);

  const stepFilm = (delta: number) => {
    const nextIdx = Math.max(0, Math.min(WORK_FILMS.length - 1, activeIndex + delta));
    if (nextIdx === activeIndex || !scrollTriggerRef.current) return;
    const st = scrollTriggerRef.current;
    const targetProgress = nextIdx / (WORK_FILMS.length - 1);
    scrollToY(st.start + (st.end - st.start) * targetProgress, 0.55);
  };

  const swipeHandlers = useHorizontalSwipe({
    onSwipeLeft: () => stepFilm(1),
    onSwipeRight: () => stepFilm(-1),
  });

  const handleCardClick = (film: WorkFilm, idx: number) => {
    if (idx === activeIndex || !scrollTriggerRef.current) {
      setLightboxFilm(film);
      return;
    }
    const st = scrollTriggerRef.current;
    const targetProgress = idx / (WORK_FILMS.length - 1);
    scrollToY(st.start + (st.end - st.start) * targetProgress, 0.65);
  };

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    const total = WORK_FILMS.length;

    const updateCards = (progress: number) => {
      const floatIdx = progress * (total - 1);
      const nearest = Math.round(floatIdx);
      setActiveIndex((prev) => (prev === nearest ? prev : nearest));

      const mobile = window.innerWidth < 768;
      const spacing = mobile ? window.innerWidth * 0.84 : Math.min(window.innerWidth * 0.54, 680);

      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const delta = i - floatIdx;
        const absD = Math.abs(delta);
        const tx = delta * spacing;
        const tz = -absD * (mobile ? 130 : 210);
        const rotY = Math.max(-52, Math.min(52, -delta * 28));
        const sc = Math.max(0.68, 1 - absD * 0.14);
        const op = absD > 2.4 ? 0 : Math.max(0.15, 1 - absD * 0.42);

        card.style.transform = `translate3d(${tx}px, 0px, ${tz}px) rotateY(${rotY}deg) scale(${sc})`;
        card.style.opacity = String(op);
        card.style.zIndex = String(20 - Math.round(absD * 5));
      });
    };

    const ctx = gsap.context(() => {
      updateCards(0);

      gsap.fromTo(
        ".work-reel-viewport",
        { y: 50, opacity: 0.75 },
        {
          y: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            end: "top top",
            scrub: true,
          },
        }
      );

      scrollTriggerRef.current = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${window.innerHeight * (window.innerWidth < 768 ? 2.3 : 2.8)}`,
        pin: true,
        scrub: getScrubLag(),
        anticipatePin: 1,
        onUpdate: (self) => {
          updateCards(self.progress);
        },
      });
    }, section);

    return () => {
      scrollTriggerRef.current = null;
      ctx.revert();
    };
  }, [reducedMotion]);

  const currentFilm = WORK_FILMS[activeIndex] ?? WORK_FILMS[0];

  if (reducedMotion) {
    return (
      <section
        id={SECTION_IDS.work}
        ref={sectionRef}
        className="relative z-30 w-full bg-surface text-ink py-24 transition-colors duration-300"
        aria-label="Selected work"
      >
        <CurvedSectionCap fill="var(--surface-primary)" />
        <div className="max-w-330 mx-auto px-5 sm:px-10 space-y-10">
          <SectionLabel text="Selected work" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {WORK_FILMS.map((film) => (
              <div
                key={film.id}
                className="rounded-2xl bg-surface-elevated border border-border-token overflow-hidden p-5 space-y-4"
              >
                <Image
                  src={film.poster}
                  alt={film.title}
                  width={960}
                  height={540}
                  unoptimized
                  className="w-full aspect-video object-cover rounded-xl"
                />
                <div className="flex items-center justify-between font-mono-label text-accent">
                  <span>{film.kind}</span>
                  <span className="tabular-nums-display">{film.index} / 08</span>
                </div>
                <h3 className="font-serif-display text-3xl text-ink-strong">{film.title}</h3>
                <p className="text-sm text-ink-muted">{film.summary}</p>
                <button
                  type="button"
                  onClick={() => setLightboxFilm(film)}
                  className="font-mono-label text-ink hover:text-accent cursor-pointer"
                >
                  Watch full screen ↗
                </button>
              </div>
            ))}
          </div>
        </div>
        {lightboxFilm && (
          <VideoLightbox
            kind={lightboxFilm.kind}
            title={lightboxFilm.title}
            videoSrc={lightboxFilm.desktopVideo}
            posterSrc={lightboxFilm.poster}
            summary={lightboxFilm.summary}
            onClose={() => setLightboxFilm(null)}
          />
        )}
      </section>
    );
  }

  return (
    <section
      id={SECTION_IDS.work}
      ref={sectionRef}
      className="relative z-30 w-full h-dvh bg-surface text-ink overflow-visible transition-colors duration-300"
      aria-label="Selected work studio"
    >
      <CurvedSectionCap fill="var(--surface-primary)" />

      <div
        ref={stageRef}
        className="relative w-full h-full overflow-hidden flex flex-col justify-between px-4 sm:px-8 lg:px-10 pt-24 sm:pt-22 lg:pt-24 pb-6 lg:pb-10 origin-center will-change-transform"
      >
        <div
          className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] max-w-205 h-[44vh] rounded-full bg-blue-mid/18 blur-[120px] pointer-events-none"
          aria-hidden="true"
        />

        <div
          className="absolute inset-x-0 bottom-0 h-[36vh] bg-linear-to-b from-surface-elevated/45 via-surface/85 to-surface border-t border-border-token pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-20 max-w-340 2xl:max-w-400 w-full mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
          <div className="space-y-2 sm:space-y-3 max-w-md">
            <SectionLabel text="Selected work" />
            <p className="font-mono-label text-ink-muted">Now screening</p>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => stepFilm(-1)}
                disabled={activeIndex === 0}
                aria-label="Previous work film"
                className="w-8 h-8 rounded-full border border-border-token bg-surface-elevated/85 flex items-center justify-center font-mono text-xs text-ink-strong hover:border-accent hover:text-accent disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => stepFilm(1)}
                disabled={activeIndex === WORK_FILMS.length - 1}
                aria-label="Next work film"
                className="w-8 h-8 rounded-full border border-border-token bg-surface-elevated/85 flex items-center justify-center font-mono text-xs text-ink-strong hover:border-accent hover:text-accent disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                ›
              </button>
            </div>
            <div className="font-serif-display tabular-nums-display text-3xl sm:text-5xl lg:text-6xl leading-none tracking-tight text-ink-strong">
              <span>{currentFilm.index}</span>
              <span className="text-accent mx-2">/</span>
              <span className="text-ink-muted">08</span>
            </div>
          </div>
        </div>

        <div
          className="work-reel-viewport relative z-20 flex-1 flex items-center justify-center my-2 touch-pan-y"
          style={{ perspective: "1300px", transformStyle: "preserve-3d" }}
          {...swipeHandlers}
        >
          <div
            className="relative w-full h-48 sm:h-72 md:h-84 lg:h-90 2xl:h-108 flex items-center justify-center"
            style={{ transformStyle: "preserve-3d" }}
          >
            {WORK_FILMS.map((film, idx) => (
              <div
                key={film.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onClick={() => handleCardClick(film, idx)}
                className="absolute w-[82vw] sm:w-[62vw] lg:w-[54vw] max-w-150 2xl:max-w-180 aspect-video cursor-pointer will-change-transform group"
                style={{ transformStyle: "preserve-3d" }}
              >
                <div className="relative w-full h-full rounded-xl overflow-hidden border border-border-token bg-surface-elevated shadow-[0_24px_70px_rgba(0,0,0,0.45)] light:shadow-[0_20px_56px_rgba(10,11,15,0.16)]">
                  <video
                    ref={(el) => {
                      videoRefs.current[idx] = el;
                    }}
                    src={isMobile ? film.mobileVideo : film.desktopVideo}
                    poster={film.poster}
                    muted
                    loop
                    playsInline
                    preload="none"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black-page/45 light:from-black-page/20 via-transparent to-transparent opacity-80 group-hover:opacity-40 transition-opacity" />
                </div>

                <div
                  className="studio-reflection hidden sm:block absolute left-0 right-0 top-[102%] h-[42%] rounded-xl overflow-hidden pointer-events-none opacity-55 light:opacity-30"
                  aria-hidden="true"
                >
                  <Image
                    src={film.poster}
                    alt=""
                    width={960}
                    height={540}
                    unoptimized
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-20 max-w-340 2xl:max-w-400 w-full mx-auto flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4">
          <div className="space-y-1 sm:space-y-1.5 max-w-2xl">
            <div className="font-mono-label text-accent">{currentFilm.kind}</div>
            <h3 className="font-serif-display text-2xl sm:text-3xl lg:text-4xl 2xl:text-5xl leading-tight text-ink-strong">
              {currentFilm.title}
            </h3>
            <p className="text-xs sm:text-sm lg:text-base text-ink-muted line-clamp-2 sm:line-clamp-none">
              {currentFilm.summary}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setLightboxFilm(currentFilm)}
            className="self-start md:self-end inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border-token bg-surface-elevated/85 font-mono-label text-ink-strong hover:border-accent hover:text-accent transition-colors cursor-pointer"
          >
            <span>Watch full screen</span>
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>

      {lightboxFilm && (
        <VideoLightbox
          kind={lightboxFilm.kind}
          title={lightboxFilm.title}
          videoSrc={lightboxFilm.desktopVideo}
          posterSrc={lightboxFilm.poster}
          summary={lightboxFilm.summary}
          onClose={() => setLightboxFilm(null)}
        />
      )}
    </section>
  );
}
