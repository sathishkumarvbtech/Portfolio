"use client";

import { useEffect, useState } from "react";
import { NAV_ITEMS, PROFILE, SECTION_IDS } from "@/constants";
import { scrollToSection, scrollToTop, useTheme } from "@/utils";

export default function Navigation() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeNavId, setActiveNavId] = useState<string>("");
  const { theme, toggleTheme } = useTheme();

  // Track which section is currently in the viewport to highlight the active nav item
  useEffect(() => {
    const ordered = [
      { navId: "", selector: `#${SECTION_IDS.hero}` },
      ...NAV_ITEMS.filter((n) => n.id !== "contact").map((n) => ({
        navId: n.id,
        selector: n.sectionSelector,
      })),
      { navId: "", selector: `#${SECTION_IDS.recognition}` },
      { navId: "contact", selector: `#${SECTION_IDS.contact}` },
    ];

    const onScroll = () => {
      const y = window.scrollY + window.innerHeight * 0.35;
      let current = "";
      for (const item of ordered) {
        const el = document.querySelector(item.selector) as HTMLElement | null;
        if (!el) continue;
        const spacer = el.closest(".pin-spacer") as HTMLElement | null;
        const top = spacer
          ? spacer.getBoundingClientRect().top + window.scrollY
          : el.getBoundingClientRect().top + window.scrollY;
        if (y >= top) {
          current = item.navId;
        }
      }
      setActiveNavId((prev) => (prev === current ? prev : current));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNav = (selector: string, progressOffset = 0) => {
    setMobileOpen(false);
    scrollToSection(selector, progressOffset);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-120 px-3 sm:px-6 lg:px-10 py-3 sm:py-5 pointer-events-none">
      <div className="max-w-360 2xl:max-w-400 mx-auto flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            scrollToTop();
          }}
          className="pointer-events-auto inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-nav-bg backdrop-blur-xl border border-border-token text-ink-strong font-serif-display text-[15px] sm:text-lg lg:text-[19px] tracking-tight shadow-[0_8px_30px_rgba(0,0,0,0.14)] hover:border-accent transition-all cursor-pointer shrink-0"
          aria-label="Back to top"
        >
          <span>{PROFILE.wordmark}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
        </button>

        {/* Centre: Floating Glass Navigation Pill with Active Indicator */}
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto hidden lg:flex items-center gap-1 p-1.5 rounded-full bg-nav-bg backdrop-blur-xl border border-border-token shadow-[0_8px_30px_rgba(0,0,0,0.14)]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeNavId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.sectionSelector, item.progressOffset)}
                className={`relative px-3 xl:px-3.5 py-1.5 rounded-full font-mono-label transition-all cursor-pointer ${
                  isActive
                    ? "bg-ink-strong text-surface shadow-sm"
                    : "text-ink-muted hover:text-ink-strong hover:bg-ink-strong/6"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Light/Dark Theme Toggle + Resume Link + Mobile Drawer Trigger */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
            className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-nav-bg backdrop-blur-xl border border-border-token text-ink-strong hover:border-accent hover:text-accent shadow-[0_8px_30px_rgba(0,0,0,0.14)] transition-all cursor-pointer"
          >
            {theme === "dark" ? (
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>

          <a
            href={PROFILE.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-nav-bg backdrop-blur-xl border border-border-token font-mono-label text-[10px]! sm:text-[11px]! tracking-[0.14em]! sm:tracking-[0.2em]! text-ink-strong hover:border-accent hover:text-accent shadow-[0_8px_30px_rgba(0,0,0,0.14)] transition-all"
          >
            <span>Resume</span>
            <span aria-hidden="true">↗</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-nav-bg backdrop-blur-xl border border-border-token text-ink-strong font-mono text-xs shadow-[0_8px_30px_rgba(0,0,0,0.14)] cursor-pointer"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? "×" : "≡"}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Glass Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="pointer-events-auto lg:hidden mt-3 mx-auto max-w-sm sm:max-w-md rounded-2xl bg-nav-bg backdrop-blur-2xl border border-border-token p-3 flex flex-col gap-1 shadow-2xl"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeNavId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.sectionSelector, item.progressOffset)}
                className={`w-full text-left px-4 py-3 rounded-xl font-mono-label flex items-center justify-between transition-colors cursor-pointer ${
                  isActive
                    ? "bg-ink-strong text-surface"
                    : "text-ink-strong hover:bg-ink-strong/8"
                }`}
              >
                <span>{item.label}</span>
                {isActive && <span className="w-1.5 h-1.5 rounded-full bg-blue-main" />}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
