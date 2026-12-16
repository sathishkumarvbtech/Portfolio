"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SECTION_IDS, SKILLS_BALLS } from "@/constants";
import { usePrefersReducedMotion, useSinkOnNextSection } from "@/hooks";
import { CurvedSectionCap, SectionLabel } from "@/components/common";

gsap.registerPlugin(ScrollTrigger);

interface BallBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  tone: "black" | "blue" | "white";
  name: string;
}

export default function SkillsPhysics() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const ballElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const bodiesRef = useRef<BallBody[]>([]);
  const hasDroppedRef = useRef(false);
  const [isVisible, setIsVisible] = useState(false);

  const reducedMotion = usePrefersReducedMotion();
  const skillsSignature = SKILLS_BALLS.map((s) => `${s.id}:${s.name}`).join("|");

  useSinkOnNextSection(stageRef, `#${SECTION_IDS.journey}`, reducedMotion);

  const triggerDropFromAbove = useCallback(() => {
    const arena = arenaRef.current;
    if (!arena || bodiesRef.current.length === 0) return;

    const w = arena.clientWidth;
    const cols = Math.max(4, Math.floor(w / 100));

    bodiesRef.current.forEach((b, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const startX = ((col + 0.5) / cols) * (w - b.r * 2) + b.r + ((row % 2) * 14 - 7);
      b.x = Math.max(b.r, Math.min(w - b.r, startX));
      b.y = -b.r - row * (b.r * 2.1) - (idx % 3) * 16;
      b.vx = (Math.random() - 0.5) * 60;
      b.vy = 60 + (idx % 4) * 25;
    });
    hasDroppedRef.current = true;
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${window.innerHeight * (window.innerWidth < 768 ? 0.25 : 0.5)}`,
        pin: true,
        anticipatePin: 1,
        onEnter: () => {
          setIsVisible(true);
          if (!hasDroppedRef.current) {
            triggerDropFromAbove();
          }
        },
        onEnterBack: () => setIsVisible(true),
        onLeave: () => setIsVisible(false),
        onLeaveBack: () => setIsVisible(false),
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion, triggerDropFromAbove]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const arena = arenaRef.current;
    if (!arena) return;

    let lastWidth = 0;
    let lastHeight = 0;

    const applyBodyLayout = (b: BallBody, idx: number) => {
      const el = ballElsRef.current[idx];
      if (!el) return;
      const longestWord = Math.max(...b.name.split(/\s+/).map((word) => word.length), 1);
      const maxWordPx = (b.r * 1.62) / (longestWord * 0.58);
      const radiusPx = b.r * 0.25;
      const fontPx = Math.max(7.5, Math.min(14.5, radiusPx, maxWordPx));
      el.style.width = `${b.r * 2}px`;
      el.style.height = `${b.r * 2}px`;
      el.style.fontSize = `${fontPx.toFixed(1)}px`;
      el.style.transform = `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0)`;
    };

    const initBodies = () => {
      const w = arena.clientWidth;
      const h = arena.clientHeight;
      if (w <= 0 || h <= 0) return;

      // Ignore minor height changes (e.g. mobile URL bar collapsing while scrolling)
      if (
        bodiesRef.current.length > 0 &&
        w === lastWidth &&
        Math.abs(h - lastHeight) < 140
      ) {
        lastHeight = h;
        bodiesRef.current.forEach((b, idx) => {
          b.x = Math.max(b.r, Math.min(w - b.r, b.x));
          b.y = Math.min(h - b.r, b.y);
          applyBodyLayout(b, idx);
        });
        return;
      }

      lastWidth = w;
      lastHeight = h;

      const count = SKILLS_BALLS.length;
      const fillRatio = w < 640 ? 0.34 : w >= 1440 ? 0.44 : 0.42;
      const targetArea = w * h * fillRatio;
      const avgRadius = Math.sqrt(targetArea / (count * Math.PI));
      const minR = w < 640 ? Math.max(19, avgRadius * 0.78) : Math.max(28, avgRadius * 0.84);
      const maxR =
        w < 640
          ? Math.min(36, avgRadius * 1.12)
          : Math.min(w >= 1440 ? 74 : 64, avgRadius * 1.15);

      const cols = Math.max(w < 640 ? 4 : 5, Math.floor(w / (avgRadius * 2.15)));

      bodiesRef.current = SKILLS_BALLS.map((skill, idx) => {
        const lenFactor = Math.min(1, Math.max(0, (skill.name.length - 5) / 14));
        const r = Math.round(minR + (maxR - minR) * (0.3 + lenFactor * 0.7));
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const startX = ((col + 0.5) / cols) * (w - r * 2) + r + ((row % 2) * 10 - 5);
        const startY = hasDroppedRef.current
          ? Math.max(r, h - r - row * r * 1.8)
          : -r - row * (r * 1.9) - (idx % 3) * 12;

        return {
          x: Math.max(r, Math.min(w - r, startX)),
          y: startY,
          vx: (Math.random() - 0.5) * 45,
          vy: hasDroppedRef.current ? 0 : 80 + (idx % 4) * 25,
          r,
          tone: skill.tone,
          name: skill.name,
        };
      });

      bodiesRef.current.forEach(applyBodyLayout);
    };

    initBodies();
    window.addEventListener("resize", initBodies);
    return () => window.removeEventListener("resize", initBodies);
  }, [reducedMotion, skillsSignature]);

  useEffect(() => {
    if (reducedMotion || !isVisible) return;
    const arena = arenaRef.current;
    if (!arena) return;

    hasDroppedRef.current = true;

    const pointer = {
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      vx: 0,
      vy: 0,
      active: false,
      dragIndex: -1,
    };

    const touchState = {
      intent: "none" as "none" | "pending" | "drag",
      startX: 0,
      startY: 0,
      hitIndex: -1,
    };

    const getLocalCoords = (clientX: number, clientY: number) => {
      const rect = arena.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    };

    const findHitBall = (x: number, y: number) => {
      const bodies = bodiesRef.current;
      for (let i = bodies.length - 1; i >= 0; i--) {
        const b = bodies[i];
        const dx = x - b.x;
        const dy = y - b.y;
        if (dx * dx + dy * dy <= b.r * b.r) {
          return i;
        }
      }
      return -1;
    };

    const onPointerDown = (e: PointerEvent) => {
      const { x, y } = getLocalCoords(e.clientX, e.clientY);
      const hitIndex = findHitBall(x, y);

      // Keep vertical touch scrolling completely unblocked on mobile; ignore empty-space touches
      if (e.pointerType === "touch") {
        if (hitIndex === -1) return;
        touchState.intent = "pending";
        touchState.startX = x;
        touchState.startY = y;
        touchState.hitIndex = hitIndex;
        pointer.x = x;
        pointer.y = y;
        pointer.prevX = x;
        pointer.prevY = y;
        return;
      }

      if (hitIndex !== -1) {
        pointer.dragIndex = hitIndex;
        pointer.x = x;
        pointer.y = y;
        pointer.prevX = x;
        pointer.prevY = y;
        pointer.active = true;
        arena.setPointerCapture?.(e.pointerId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const { x, y } = getLocalCoords(e.clientX, e.clientY);

      if (e.pointerType === "touch") {
        if (touchState.intent === "pending") {
          const dx = x - touchState.startX;
          const dy = y - touchState.startY;
          if (Math.hypot(dx, dy) > 8) {
            if (Math.abs(dy) >= Math.abs(dx)) {
              // Vertical scroll gesture — yield completely to browser pan-y
              touchState.intent = "none";
              touchState.hitIndex = -1;
              pointer.dragIndex = -1;
              pointer.active = false;
              return;
            }
            if (touchState.hitIndex !== -1) {
              touchState.intent = "drag";
              pointer.dragIndex = touchState.hitIndex;
              pointer.active = true;
            } else {
              touchState.intent = "none";
            }
          }
        }
        if (touchState.intent !== "drag") return;
      }

      pointer.vx = (x - pointer.x) * 45;
      pointer.vy = (y - pointer.y) * 45;
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        if (touchState.intent === "pending" && touchState.hitIndex !== -1) {
          const tapped = bodiesRef.current[touchState.hitIndex];
          if (tapped) {
            tapped.vy = -460;
            tapped.vx += (Math.random() - 0.5) * 260;
          }
        }
        touchState.intent = "none";
        touchState.hitIndex = -1;
        pointer.dragIndex = -1;
        pointer.active = false;
        return;
      }

      if (pointer.dragIndex !== -1) {
        const b = bodiesRef.current[pointer.dragIndex];
        if (b) {
          b.vx = Math.max(-1400, Math.min(1400, pointer.vx * 0.85));
          b.vy = Math.max(-1400, Math.min(1400, pointer.vy * 0.85));
        }
        pointer.dragIndex = -1;
        arena.releasePointerCapture?.(e.pointerId);
      }
    };

    const onPointerLeave = () => {
      touchState.intent = "none";
      touchState.hitIndex = -1;
      pointer.active = false;
      pointer.dragIndex = -1;
    };

    arena.addEventListener("pointerdown", onPointerDown);
    arena.addEventListener("pointermove", onPointerMove);
    arena.addEventListener("pointerup", onPointerUp);
    arena.addEventListener("pointercancel", onPointerUp);
    arena.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    let lastTime = performance.now();
    let accumulator = 0;
    const FIXED_DT = 1 / 60;
    const GRAVITY = 1380;
    const BOUNCE = 0.44;
    const DAMPING = 0.994;

    const stepPhysics = () => {
      const w = arena.clientWidth;
      const h = arena.clientHeight;
      const bodies = bodiesRef.current;

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if (pointer.dragIndex === i) {
          b.vx = (pointer.x - b.x) * 18;
          b.vy = (pointer.y - b.y) * 18;
          b.x = Math.max(b.r, Math.min(w - b.r, pointer.x));
          b.y = Math.max(b.r, Math.min(h - b.r, pointer.y));
          continue;
        }

        b.vy += GRAVITY * FIXED_DT;
        b.vx *= DAMPING;
        b.vy *= DAMPING;
        b.x += b.vx * FIXED_DT;
        b.y += b.vy * FIXED_DT;

        if (pointer.active && pointer.dragIndex === -1) {
          const dx = b.x - pointer.x;
          const dy = b.y - pointer.y;
          const pushR = b.r + 34;
          const distSq = dx * dx + dy * dy;
          if (distSq < pushR * pushR && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = pushR - dist;
            b.x += nx * overlap * 0.45;
            b.y += ny * overlap * 0.45;
            b.vx += nx * 380 + pointer.vx * 0.14;
            b.vy += ny * 380 + pointer.vy * 0.14;
          }
        }
      }

      for (let iter = 0; iter < 8; iter++) {
        for (let i = 0; i < bodies.length; i++) {
          const a = bodies[i];

          if (a.x - a.r < 0) {
            a.x = a.r;
            if (a.vx < 0) a.vx = -a.vx * BOUNCE;
          } else if (a.x + a.r > w) {
            a.x = w - a.r;
            if (a.vx > 0) a.vx = -a.vx * BOUNCE;
          }

          if (a.y + a.r > h) {
            a.y = h - a.r;
            if (a.vy > 0) a.vy = -a.vy * BOUNCE;
            a.vx *= 0.96;
          } else if (a.y - a.r < -h * 1.5) {
            a.y = -h * 1.5 + a.r;
          }

          for (let j = i + 1; j < bodies.length; j++) {
            const b = bodies[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minD = a.r + b.r + 3;
            const dSq = dx * dx + dy * dy;

            if (dSq < minD * minD) {
              const dist = Math.sqrt(dSq) || 0.001;
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = (minD - dist) * 0.5;

              if (pointer.dragIndex !== i) {
                a.x -= nx * overlap;
                a.y -= ny * overlap;
              }
              if (pointer.dragIndex !== j) {
                b.x += nx * overlap;
                b.y += ny * overlap;
              }

              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const velAlongNormal = rvx * nx + rvy * ny;
              if (velAlongNormal < 0) {
                const jImpulse = -(1 + BOUNCE) * velAlongNormal * 0.5;
                if (pointer.dragIndex !== i) {
                  a.vx -= jImpulse * nx;
                  a.vy -= jImpulse * ny;
                }
                if (pointer.dragIndex !== j) {
                  b.vx += jImpulse * nx;
                  b.vy += jImpulse * ny;
                }
              }
            }
          }
        }
      }
    };

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const frameDt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      accumulator += frameDt;

      while (accumulator >= FIXED_DT) {
        stepPhysics();
        accumulator -= FIXED_DT;
      }

      const bodies = bodiesRef.current;
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        const el = ballElsRef.current[i];
        if (el) {
          el.style.transform = `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0)`;
        }
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      arena.removeEventListener("pointerdown", onPointerDown);
      arena.removeEventListener("pointermove", onPointerMove);
      arena.removeEventListener("pointerup", onPointerUp);
      arena.removeEventListener("pointercancel", onPointerUp);
      arena.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [isVisible, reducedMotion, skillsSignature]);

  const getBallClasses = (tone: "black" | "blue" | "white") => {
    if (tone === "black") {
      return "bg-linear-to-br from-[#2b3140] via-[#181c26] to-[#10131a] text-white-text border border-blue-light/35 shadow-[inset_0_4px_12px_rgba(163,196,241,0.24),0_12px_28px_rgba(0,0,0,0.65)] light:from-[#232732] light:via-black-ink light:to-[#050608] light:border-white/15 light:shadow-[inset_0_4px_10px_rgba(255,255,255,0.22),0_10px_24px_rgba(7,8,12,0.28)]";
    }
    if (tone === "blue") {
      return "bg-linear-to-br from-blue-light via-blue-main to-blue-mid text-black-ink shadow-[inset_0_4px_10px_rgba(255,255,255,0.55),0_10px_24px_rgba(47,102,184,0.28)]";
    }
    return "bg-linear-to-br from-white-pure to-[#e7ebf2] text-black-ink border border-black-ink/20 shadow-[inset_0_4px_10px_rgba(255,255,255,0.9),0_8px_20px_rgba(7,8,12,0.14)]";
  };

  if (reducedMotion) {
    return (
      <section
        id={SECTION_IDS.skills}
        ref={sectionRef}
        className="relative z-50 w-full bg-surface-skills text-ink py-24 transition-colors duration-300"
        aria-label="Skills"
      >
        <CurvedSectionCap fill="var(--surface-skills)" />
        <div className="max-w-340 mx-auto px-5 sm:px-10 space-y-10">
          <SectionLabel text="Skills" />
          <h2 className="font-serif-display text-4xl sm:text-6xl text-ink-strong">
            The stack, <span className="italic text-accent">in your hands</span>
          </h2>
          <div className="flex flex-wrap gap-3">
            {SKILLS_BALLS.map((skill) => (
              <div
                key={skill.id}
                className={`px-5 py-3 rounded-full font-sans-body font-medium text-sm ${getBallClasses(
                  skill.tone
                )}`}
              >
                {skill.name}
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id={SECTION_IDS.skills}
      ref={sectionRef}
      className="relative z-50 w-full h-dvh bg-surface-skills text-ink overflow-visible transition-colors duration-300"
      aria-label="Skills"
    >
      <CurvedSectionCap fill="var(--surface-skills)" />

      <div
        ref={stageRef}
        className="relative w-full h-full overflow-hidden flex flex-col justify-between px-4 sm:px-8 lg:px-10 pt-18 sm:pt-22 lg:pt-24 pb-4 sm:pb-6 origin-center will-change-transform"
      >
        <div className="relative z-20 max-w-340 2xl:max-w-400 w-full mx-auto flex flex-col md:flex-row md:items-end justify-between gap-3 md:gap-4">
          <div className="space-y-2 sm:space-y-3">
            <SectionLabel
              text="Skills"
              className="text-ink-muted"
            />
            <h2 className="font-serif-display text-[clamp(1.85rem,4.4vw,3.9rem)] leading-[1.02] tracking-tight text-ink-strong">
              The stack,{" "}
              <span className="italic text-accent">in your hands</span>
            </h2>
          </div>

          <div className="flex flex-col sm:items-end gap-1.5 sm:gap-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 sm:gap-4 font-mono-label text-[9.5px]! sm:text-[11px]! text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#232732] border border-blue-light/60 light:bg-black-ink light:border-black-ink/30" />
                <span>Backend, DB & DevOps</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-main" />
                <span>Frontend & Agentic AI</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-white-pure border border-black-ink/35" />
                <span>DSA, Frameworks & Web</span>
              </span>
            </div>
            <p className="font-mono-label text-[9.5px]! sm:text-[11px]! text-accent">
              Tap or drag them · Scroll to continue
            </p>
          </div>
        </div>

        <div
          ref={arenaRef}
          className="relative flex-1 max-w-340 2xl:max-w-400 w-full mx-auto mt-2 sm:mt-4 select-none touch-pan-y overflow-hidden"
        >
          {SKILLS_BALLS.map((skill, idx) => (
            <div
              key={skill.id}
              ref={(el) => {
                ballElsRef.current[idx] = el;
              }}
              style={{ width: 88, height: 88 }}
              className={`absolute top-0 left-0 rounded-full flex items-center justify-center text-center px-2.5 font-sans-body font-medium leading-[1.15] cursor-grab active:cursor-grabbing will-change-transform ${getBallClasses(
                skill.tone
              )}`}
            >
              <span>{skill.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
