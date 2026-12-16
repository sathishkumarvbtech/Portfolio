"use client";

import { useEffect, useState } from "react";
import { PROFILE, SECTION_COLORS, SECTION_IDS } from "@/constants";
import { scrollToTop } from "@/utils";
import { CurvedSectionCap, SectionLabel } from "@/components/common";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [localTime, setLocalTime] = useState("--:--:--");

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: PROFILE.timeZone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date());
        setLocalTime(formatted);
      } catch {
        setLocalTime(new Date().toLocaleTimeString());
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
      className="relative z-80 w-full min-h-screen bg-black-page text-white-text overflow-visible flex flex-col justify-between px-5 sm:px-10 pt-24 pb-10"
      aria-label="Contact"
    >
      <CurvedSectionCap fill={SECTION_COLORS.blackPage} />

      <div />

      <div className="relative z-10 max-w-3xl mx-auto text-center space-y-8 py-12">
        <div className="flex justify-center">
          <div className="w-44">
            <SectionLabel text="Contact" />
          </div>
        </div>

        <h2 className="font-serif-display text-4xl sm:text-6xl md:text-7xl leading-[1.04] tracking-tight text-white-text">
          Have an idea?{" "}
          <span className="italic text-blue-main">Let&apos;s build it calmly.</span>
        </h2>

        <div className="pt-2 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={copyEmail}
            className="inline-flex items-center gap-3 px-7 py-4 rounded-full bg-white-pure text-black-ink font-sans-body font-medium text-base sm:text-lg shadow-[0_14px_40px_rgba(132,175,229,0.2)] hover:bg-blue-light transition-colors cursor-pointer"
          >
            <span>{PROFILE.email}</span>
            <span className="font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full bg-black-ink text-white-pure">
              {copied ? "Copied" : "Copy"}
            </span>
          </button>

          <div
            role="status"
            aria-live="polite"
            className={`font-mono-label text-blue-main transition-opacity duration-300 ${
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
            className="font-mono-label text-white-text hover:text-blue-main transition-colors"
          >
            LinkedIn ↗
          </a>
          <a
            href={PROFILE.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-label text-white-text hover:text-blue-main transition-colors"
          >
            Resume ↗
          </a>
        </div>

        <p className="font-script-sig text-4xl sm:text-5xl text-blue-main pt-2">
          {PROFILE.name}
        </p>
      </div>

      <footer className="relative z-10 max-w-340 w-full mx-auto pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono-label text-white-dim">
        <div>
          © {new Date().getFullYear()} {PROFILE.name}
        </div>
        <div>
          {PROFILE.timeLabel} · {localTime}
        </div>
        <button
          type="button"
          onClick={scrollToTop}
          className="text-white-text hover:text-blue-main transition-colors cursor-pointer"
        >
          Back to top ↑
        </button>
      </footer>
    </section>
  );
}
