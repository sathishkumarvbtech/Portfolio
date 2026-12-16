"use client";

import { useEffect, useState } from "react";
import { PROFILE } from "@/constants";
import { usePrefersReducedMotion } from "@/hooks";
import BrandMark from "./BrandMark";

interface PageLoaderProps {
  /** Keep mounted statically when rendered inside Next.js loading.tsx route fallback. */
  staticFallback?: boolean;
}

/**
 * Full-screen branded SV monogram preloader with smooth exit reveal.
 */
export default function PageLoader({ staticFallback = false }: PageLoaderProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [phase, setPhase] = useState<"loading" | "exiting" | "done">("loading");
  const [progress, setProgress] = useState(staticFallback ? 64 : 18);

  useEffect(() => {
    if (staticFallback) return;

    const mountedAt = Date.now();
    const minDuration = reducedMotion ? 100 : 650;

    const pTimer1 = setTimeout(() => setProgress(68), 90);
    const pTimer2 = setTimeout(() => setProgress(94), 380);

    let finished = false;
    let exitTimer: ReturnType<typeof setTimeout> | undefined;
    let doneTimer: ReturnType<typeof setTimeout> | undefined;

    const finishLoading = () => {
      if (finished) return;
      finished = true;
      const elapsed = Date.now() - mountedAt;
      const waitMs = Math.max(0, minDuration - elapsed);

      exitTimer = setTimeout(() => {
        setProgress(100);
        setPhase("exiting");
        doneTimer = setTimeout(() => {
          setPhase("done");
        }, reducedMotion ? 150 : 480);
      }, waitMs);
    };

    const safetyTimer = setTimeout(finishLoading, 1100);

    if (document.readyState === "complete") {
      finishLoading();
    } else {
      window.addEventListener("load", finishLoading, { once: true });
    }

    return () => {
      clearTimeout(pTimer1);
      clearTimeout(pTimer2);
      clearTimeout(safetyTimer);
      if (exitTimer) clearTimeout(exitTimer);
      if (doneTimer) clearTimeout(doneTimer);
      window.removeEventListener("load", finishLoading);
    };
  }, [reducedMotion, staticFallback]);

  if (!staticFallback && phase === "done") return null;

  const isExiting = !staticFallback && phase === "exiting";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Sathishkumar V portfolio"
      className={`fixed inset-0 z-200 flex flex-col items-center justify-center bg-surface text-ink px-6 transition-all duration-500 ease-out ${
        isExiting ? "opacity-0 -translate-y-2 pointer-events-none" : "opacity-100 translate-y-0"
      }`}
    >
      <div
        className="absolute w-72 h-72 rounded-full bg-accent/14 blur-[90px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col items-center text-center gap-5">
        <BrandMark size={88} animate={!reducedMotion} />

        <div className="space-y-1.5">
          <div className="font-serif-display text-2xl sm:text-3xl tracking-tight text-ink-strong">
            {PROFILE.name}
          </div>
          <div className="inline-flex items-center gap-2 font-mono-label text-[10px]! sm:text-[11px]! text-accent">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
            <span>
              {PROFILE.roleLine1} {PROFILE.roleLine2}
            </span>
          </div>
        </div>

        <div className="w-44 sm:w-56 h-0.5 rounded-full bg-border-token overflow-hidden mt-1">
          <div
            className="h-full bg-accent transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
