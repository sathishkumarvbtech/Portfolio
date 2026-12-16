"use client";

import { useState } from "react";
import { NAV_ITEMS, PROFILE } from "@/constants";
import { scrollToSection, scrollToTop } from "@/utils";

export default function Navigation() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (selector: string, progressOffset = 0) => {
    setMobileOpen(false);
    scrollToSection(selector, progressOffset);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-120 px-5 sm:px-10 py-5 pointer-events-none">
      <div className="max-w-360 mx-auto flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            scrollToTop();
          }}
          className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-black-page/75 backdrop-blur-md border border-white/10 text-white-text font-serif-display text-lg tracking-tight hover:border-blue-main/50 transition-colors cursor-pointer"
          aria-label="Back to top"
        >
          <span>{PROFILE.wordmark}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-blue-main" aria-hidden="true" />
        </button>

        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-black-page/75 backdrop-blur-md border border-white/10"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.sectionSelector, item.progressOffset)}
              className="px-3.5 py-1.5 rounded-full font-mono-label text-white-dim hover:text-white-pure hover:bg-white/5 transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="pointer-events-auto flex items-center gap-2">
          <a
            href={PROFILE.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black-page/75 backdrop-blur-md border border-white/15 font-mono-label text-white-text hover:border-blue-main hover:text-blue-main transition-colors"
          >
            <span>Resume</span>
            <span aria-hidden="true">↗</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full bg-black-page/80 backdrop-blur-md border border-white/15 text-white-text font-mono text-xs cursor-pointer"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? "×" : "≡"}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="pointer-events-auto md:hidden mt-3 mx-auto max-w-sm rounded-2xl bg-black-ink/95 backdrop-blur-xl border border-white/15 p-3 flex flex-col gap-1 shadow-2xl"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.sectionSelector, item.progressOffset)}
              className="w-full text-left px-4 py-3 rounded-xl font-mono-label text-white-text hover:bg-white/10 transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
