"use client";

import { useEffect, useState } from "react";
import { PROFILE, SECTION_IDS } from "@/constants";
import { scrollToTop } from "@/utils";
import { CurvedSectionCap, SectionLabel } from "@/components/common";

export default function Contact() {
  const [copyStatus, setCopyStatus] = useState("");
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

  const copyEmail = async () => {
    setCopyStatus("");
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Copy failed. Select the email address to copy it manually.");
    }
  };

  useEffect(() => {
    if (!copyStatus) return;
    const timer = setTimeout(() => setCopyStatus(""), 3500);
    return () => clearTimeout(timer);
  }, [copyStatus]);

  return (
    <section
      id={SECTION_IDS.contact}
      className="relative z-80 w-full min-h-dvh bg-surface text-ink overflow-visible flex flex-col justify-between px-5 sm:px-10 pt-24 pb-10 transition-colors duration-300"
      aria-label="Contact"
    >
      <CurvedSectionCap fill="var(--surface-primary)" />

      <section aria-labelledby="services" className="mx-auto max-w-4xl text-center space-y-4">
        <h2 id="services" className="font-serif-display text-4xl sm:text-6xl text-accent">Freelance Services</h2>
        <p className="text-ink-muted max-w-xl mx-auto">
          Available for freelance projects worldwide. I build with MERN or pair React/Next.js with Python/FastAPI.
        </p>
        <ul className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          {["Web apps", "Dashboards", "Business websites", "API integrations"].map(service => (
            <li key={service} className="border-y border-border-token py-4">{service}</li>
          ))}
        </ul>
      </section>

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
          Hiring a senior developer? Send the role description or tell me what you need built.
        </p>

        <div className="flex flex-col items-center gap-2">
          <a href={`mailto:${PROFILE.email}`} className="px-5 py-3 rounded-full bg-ink-strong text-surface hover:bg-accent">
            {PROFILE.email}
          </a>
          <button type="button" onClick={copyEmail} className="cursor-pointer py-2 text-accent underline underline-offset-4">
            Copy Email
          </button>
          <span role="status" className="min-h-5 text-sm">{copyStatus}</span>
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
