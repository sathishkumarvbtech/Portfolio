"use client";

import { useEffect, useState } from "react";
import { PROFILE, SECTION_IDS } from "@/constants";
import { scrollToTop } from "@/utils";
import { CurvedSectionCap, SectionLabel } from "@/components/common";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [localTime, setLocalTime] = useState("--:--:--");
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentYear(now.getFullYear());
      try {
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: PROFILE.timeZone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(now);
        setLocalTime(formatted);
      } catch {
        setLocalTime(now.toLocaleTimeString());
      }
    };

    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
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

      <div className="relative z-10 max-w-3xl mx-auto text-center space-y-8 py-12">
        <div className="flex justify-center">
          <div className="w-44">
            <SectionLabel text="Contact" />
          </div>
        </div>

        <h2 className="font-serif-display text-[clamp(2.4rem,5.5vw,4.5rem)] leading-[1.04] tracking-tight text-ink-strong">
          Have an idea?{" "}
          <span className="italic text-accent">Let&apos;s build it calmly.</span>
        </h2>

        <div className="pt-2 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={copyEmail}
            className="inline-flex items-center gap-3 px-7 py-4 rounded-full bg-ink-strong text-surface font-sans-body font-medium text-base sm:text-lg shadow-[0_14px_40px_rgba(132,175,229,0.2)] hover:bg-accent hover:text-white-pure transition-colors cursor-pointer"
          >
            <span>{PROFILE.email}</span>
            <span className="font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full bg-surface text-ink-strong">
              {copied ? "Copied" : "Copy"}
            </span>
          </button>

          <div
            role="status"
            aria-live="polite"
            className={`font-mono-label text-accent transition-opacity duration-300 ${
              copied ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            Email copied to clipboard
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 pt-2">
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

      <footer className="relative z-10 max-w-340 w-full mx-auto pt-8 border-t border-border-token flex flex-col sm:flex-row items-center justify-between gap-4 font-mono-label text-ink-muted">
        <div className="tabular-nums-display">
          © {currentYear} {PROFILE.name}
        </div>
        <div className="tabular-nums-display">
          {PROFILE.timeLabel} · {localTime}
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
