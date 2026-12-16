"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { NAV_ITEMS, PROFILE, SECTION_IDS } from "@/constants";
import { getSectionScrollTop, scrollToSection, scrollToTop, useTheme } from "@/utils";

interface PillGeometry {
  left: number;
  width: number;
  visible: boolean;
}

export default function Navigation() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeNavId, setActiveNavId] = useState<string>("");
  const [scrollProgress, setScrollProgress] = useState(0);
  const { theme, toggleTheme } = useTheme();

  const headerRef = useRef<HTMLElement | null>(null);
  const desktopNavRef = useRef<HTMLElement | null>(null);
  const desktopBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [desktopPill, setDesktopPill] = useState<PillGeometry>({ left: 0, width: 0, visible: false });

  const syncDesktopPill = useCallback((navId: string) => {
    const btn = navId ? desktopBtnRefs.current[navId] : null;
    if (btn) {
      setDesktopPill({ left: btn.offsetLeft, width: btn.offsetWidth, visible: true });
    } else {
      setDesktopPill((prev) => ({ ...prev, visible: false }));
    }
  }, []);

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

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));

      const y = window.scrollY + window.innerHeight * 0.35;
      let current = "";
      for (const item of ordered) {
        const top = getSectionScrollTop(item.selector);
        if (top !== null && y >= top) {
          current = item.navId;
        }
      }
      setActiveNavId((prev) => (prev === current ? prev : current));
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  useEffect(() => {
    syncDesktopPill(activeNavId);
    const onResize = () => syncDesktopPill(activeNavId);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeNavId, syncDesktopPill]);

  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [mobileOpen]);

  const handleNav = (selector: string, progressOffset = 0) => {
    setMobileOpen(false);
    scrollToSection(selector, progressOffset);
  };

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 right-0 z-120 px-3 sm:px-6 lg:px-10 py-3 sm:py-5 pointer-events-none"
    >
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

        {/* Centre: Desktop Floating Glass Nav with Moving Active Pill & Scroll Progress */}
        <div className="pointer-events-auto hidden lg:block relative rounded-full bg-nav-bg/92 backdrop-blur-xl border border-border-token shadow-[0_8px_28px_rgba(0,0,0,0.16)] overflow-hidden">
          <nav
            ref={desktopNavRef}
            aria-label="Primary navigation"
            className="relative flex items-center gap-1 p-1.5"
          >
            <span
              aria-hidden="true"
              className={`absolute top-1.5 bottom-1.5 left-0 rounded-full bg-ink-strong shadow-sm transition-all duration-300 ease-out pointer-events-none ${
                desktopPill.visible ? "opacity-100" : "opacity-0"
              }`}
              style={{
                transform: `translate3d(${desktopPill.left}px, 0, 0)`,
                width: `${desktopPill.width}px`,
              }}
            />

            {NAV_ITEMS.map((item) => {
              const isActive = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    desktopBtnRefs.current[item.id] = el;
                  }}
                  type="button"
                  onClick={() => handleNav(item.sectionSelector, item.progressOffset)}
                  className={`relative z-10 px-3 xl:px-3.5 py-1.5 rounded-full font-mono-label whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                    isActive ? "text-surface" : "text-ink-muted hover:text-ink-strong"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <span
            aria-hidden="true"
            className="absolute left-0 right-0 bottom-0 h-0.5 bg-ink-strong/10 pointer-events-none"
          >
            <span
              className="block h-full bg-accent"
              style={{ width: `${(scrollProgress * 100).toFixed(1)}%` }}
            />
          </span>
        </div>

        {/* Right: Theme Toggle + Resume Link + Responsive Mobile Menu Open/Close Icon */}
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
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className={`lg:hidden inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full backdrop-blur-xl border shadow-[0_8px_30px_rgba(0,0,0,0.14)] transition-all cursor-pointer ${
              mobileOpen
                ? "bg-ink-strong border-ink-strong text-surface"
                : "bg-nav-bg border-border-token text-ink-strong hover:border-accent hover:text-accent"
            }`}
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {mobileOpen ? (
                <>
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Responsive Small-Screen Glass Menu Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="pointer-events-auto lg:hidden relative overflow-hidden mt-2.5 mx-auto max-w-sm sm:max-w-md rounded-2xl bg-nav-bg/95 backdrop-blur-2xl border border-border-token p-2.5 flex flex-col gap-1 shadow-2xl"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeNavId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.sectionSelector, item.progressOffset)}
                className={`w-full text-left px-4 py-2.5 rounded-xl font-mono-label flex items-center justify-between transition-colors cursor-pointer ${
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

          <span
            aria-hidden="true"
            className="absolute left-0 right-0 bottom-0 h-0.5 bg-ink-strong/10 pointer-events-none"
          >
            <span
              className="block h-full bg-accent"
              style={{ width: `${(scrollProgress * 100).toFixed(1)}%` }}
            />
          </span>
        </nav>
      )}
    </header>
  );
}
