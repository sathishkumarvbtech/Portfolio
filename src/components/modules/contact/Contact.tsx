"use client";

import { useEffect, useState } from "react";
import { PROFILE, SECTION_IDS } from "@/constants";
import { scrollToTop } from "@/utils";
import { CurvedSectionCap, SectionLabel } from "@/components/common";

export default function Contact() {
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);
  const [regionLabel, setRegionLabel] = useState(PROFILE.timeLabel);
  const [localDateTime, setLocalDateTime] = useState("--");
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentYear(now.getFullYear());
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const city = tz ? tz.split("/").pop()?.replace(/_/g, " ") : "";
        const dateStr = new Intl.DateTimeFormat(undefined, {
          weekday: "short",
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(now);
        const timeStr = new Intl.DateTimeFormat(undefined, {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          timeZoneName: "short",
        }).format(now);

        setRegionLabel(city || PROFILE.timeLabel);
        setLocalDateTime(`${dateStr} · ${timeStr}`);
      } catch {
        setRegionLabel(PROFILE.timeLabel);
        setLocalDateTime(`${now.toLocaleDateString()} · ${now.toLocaleTimeString()}`);
      }
    };

    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const copyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(email);
      setTimeout(() => setCopiedEmail(null), 2600);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <section
      id={SECTION_IDS.contact}
      className="relative z-80 w-full min-h-screen bg-surface text-ink overflow-visible flex flex-col justify-between px-5 sm:px-10 pt-24 pb-10 transition-colors duration-300"
      aria-label="Contact"
    >
      <CurvedSectionCap fill="var(--surface-primary)" />

      <div />

      <div className="relative z-10 max-w-3xl 2xl:max-w-4xl mx-auto text-center space-y-5 sm:space-y-7 py-8 sm:py-12">
        <div className="flex justify-center">
          <div className="w-40 sm:w-44">
            <SectionLabel text="Contact" />
          </div>
        </div>

        <h2 className="font-serif-display text-[clamp(2rem,5.5vw,4.75rem)] leading-[1.04] tracking-tight text-ink-strong">
          Have an idea?{" "}
          <span className="italic text-accent">Let&apos;s build it calmly.</span>
        </h2>

        <p className="text-xs sm:text-sm md:text-base text-ink-muted max-w-xl mx-auto leading-relaxed">
          Open to Senior Software Engineer roles and freelance client projects—building custom web
          applications, websites, Node/Express/NestJS &amp; Python/FastAPI APIs, Agentic AI
          automation, and DevOps delivery.
        </p>

        <div className="pt-1 flex flex-col items-center gap-3 w-full">
          <button
            type="button"
            onClick={() => copyEmail(PROFILE.email)}
            className="inline-flex items-center gap-2 sm:gap-3 px-4 sm:px-7 py-3 sm:py-4 rounded-full bg-ink-strong text-surface font-sans-body font-medium text-xs sm:text-base lg:text-lg max-w-full shadow-[0_14px_40px_rgba(132,175,229,0.2)] hover:bg-accent hover:text-white-pure transition-colors cursor-pointer"
          >
            <span className="truncate">{PROFILE.email}</span>
            <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-widest px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-surface text-ink-strong shrink-0">
              {copiedEmail === PROFILE.email ? "Copied" : "Copy"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => copyEmail(PROFILE.secondaryEmail)}
            className="font-mono-label normal-case tracking-wider text-ink-muted hover:text-accent transition-colors cursor-pointer"
          >
            DIRECT: {PROFILE.secondaryEmail}{" "}
            {copiedEmail === PROFILE.secondaryEmail ? "· COPIED" : ""}
          </button>

          <div
            role="status"
            aria-live="polite"
            className={`font-mono-label text-accent transition-opacity duration-300 ${
              copiedEmail ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            Email copied to clipboard
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 pt-1">
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-label text-ink-strong hover:text-accent transition-colors"
          >
            LinkedIn ↗
          </a>
          <a
            href={PROFILE.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-label text-ink-strong hover:text-accent transition-colors"
          >
            Resume ↗
          </a>
        </div>

        <p className="font-script-sig text-4xl sm:text-5xl text-accent pt-2">
          {PROFILE.name}
        </p>
      </div>

      <footer className="relative z-10 max-w-340 2xl:max-w-400 w-full mx-auto pt-6 sm:pt-8 border-t border-border-token flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 font-mono-label text-ink-muted">
        <div className="tabular-nums-display">
          © {currentYear} <span className="normal-case">{PROFILE.name}</span>
        </div>
        <div className="tabular-nums-display text-center">
          {regionLabel} · {localDateTime}
        </div>
        <button
          type="button"
          onClick={scrollToTop}
          className="text-ink-strong hover:text-accent transition-colors cursor-pointer"
        >
          Back to top ↑
        </button>
      </footer>
    </section>
  );
}
