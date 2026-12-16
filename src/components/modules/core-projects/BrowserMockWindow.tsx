"use client";

import type { CoreProject } from "@/types";

interface BrowserMockWindowProps {
  project: CoreProject;
  beatIndex: number;
}

/**
 * High-contrast browser window with progressive product mocks synced to each project beat.
 */
export default function BrowserMockWindow({ project, beatIndex }: BrowserMockWindowProps) {
  return (
    <div className="relative rounded-2xl bg-surface-elevated light:bg-white-pure text-ink border border-border-token shadow-[0_32px_80px_rgba(0,0,0,0.48)] light:shadow-[0_24px_64px_rgba(10,11,15,0.16)] overflow-hidden transition-colors duration-300">
      <div className="px-4 py-3 bg-black-ink light:bg-white-text border-b border-border-token flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full bg-white/25 light:bg-black-ink/30" />
          <span className="w-2.5 h-2.5 rounded-full bg-white/15 light:bg-black-ink/20" />
          <span className="w-2.5 h-2.5 rounded-full bg-accent" />
        </div>
        <div className="px-3.5 py-1 rounded-full bg-black-panel light:bg-white-pure border border-border-token font-mono text-[10px] text-ink-muted truncate max-w-60">
          {project.urlPill}
        </div>
        <span className="font-mono text-[9px] uppercase tracking-widest text-accent">
          LIVE MOCK
        </span>
      </div>

      <div className="p-2.5 sm:p-5 lg:p-6 min-h-30 sm:min-h-56 lg:min-h-72.5 flex flex-col justify-between gap-2 sm:gap-3.5 lg:gap-4 bg-surface-elevated light:bg-white-pure transition-colors duration-300">
        {project.mockType === "lms" && (
          <>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-accent">
                  Course Pipeline
                </div>
                <div className="font-serif-display text-xl sm:text-2xl text-ink-strong">
                  {beatIndex === 0
                    ? "Async Module Queue"
                    : beatIndex === 1
                    ? "TanStack Query Hydration"
                    : "Synced Learner Progress"}
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-ink-strong text-surface font-mono text-[10px]">
                {beatIndex === 0 ? "PENDING" : beatIndex === 1 ? "CACHING" : "LIVE SYNC"}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {["Module 01", "Module 02", "Module 03"].map((mod, i) => {
                const filled =
                  beatIndex === 2 || (beatIndex === 1 && i <= 1) || (beatIndex === 0 && i === 0);
                return (
                  <div
                    key={mod}
                    className={`p-3 rounded-xl border transition-all duration-500 ${
                      filled
                        ? "bg-blue-mid/20 light:bg-blue-light/25 border-accent"
                        : "bg-black-ink light:bg-white-text border-border-token"
                    }`}
                  >
                    <div className="font-mono text-[9px] text-ink-muted">{mod}</div>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-ink-strong/10 overflow-hidden">
                      <div
                        className="h-full bg-accent transition-all duration-500"
                        style={{ width: filled ? "100%" : "28%" }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-3.5 rounded-xl bg-black-ink border border-border-token text-white-text flex items-center justify-between transition-all duration-500">
              <span className="font-mono text-[10px] text-blue-main">
                {beatIndex === 0
                  ? "Waiting on RESTful module state..."
                  : beatIndex === 1
                  ? "Optimistic UI + Query invalidation active"
                  : "Concurrent module states synchronized"}
              </span>
              <span className="font-serif-display tabular-nums-display text-lg text-white-pure">
                {beatIndex === 0 ? "32%" : beatIndex === 1 ? "74%" : "100%"}
              </span>
            </div>
          </>
        )}

        {project.mockType === "myledger" && (
          <>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-accent">
                  Permission & Schema Matrix
                </div>
                <div className="font-serif-display text-xl sm:text-2xl text-ink-strong">
                  {beatIndex === 0
                    ? "Unchecked Form Actions"
                    : beatIndex === 1
                    ? "RBAC + Formik & Yup Guard"
                    : "~40% Validation Error Cut"}
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-accent text-surface light:text-white-pure font-mono text-[10px]">
                RBAC
              </span>
            </div>

            <div className="space-y-2">
              {[
                { role: "Admin", access: "Full Financial Governance" },
                { role: "Reporting", access: "Read-Only Audit Views" },
                { role: "Employee", access: "Scoped Ledger Actions" },
              ].map((row, idx) => (
                <div
                  key={row.role}
                  className={`px-3.5 py-2.5 rounded-xl border flex items-center justify-between transition-all duration-500 ${
                    beatIndex >= 1
                      ? "bg-black-ink light:bg-white-text border-accent/50"
                      : "bg-black-ink light:bg-white-text border-border-token"
                  }`}
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold text-ink-strong">
                      {row.role}
                    </span>
                    <span className="block text-xs text-ink-muted">{row.access}</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-mono text-[9px] transition-colors duration-300 ${
                      beatIndex >= 1 || idx === 0
                        ? "bg-ink-strong text-surface"
                        : "bg-ink-strong/10 text-ink-muted"
                    }`}
                  >
                    {beatIndex === 0 ? "PENDING" : beatIndex === 1 ? "SCHEMA OK" : "GUARDED"}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {project.mockType === "cloud" && (
          <>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-accent">
                  Multi-Tenant Cloud Edge
                </div>
                <div className="font-serif-display text-xl sm:text-2xl text-ink-strong">
                  {beatIndex === 0
                    ? "High-Concurrency Load"
                    : beatIndex === 1
                    ? "Hybrid SSR/SSG + Caching"
                    : "50,000+ MAU · ~35% Faster"}
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-ink-strong text-surface font-mono text-[10px]">
                {beatIndex === 2 ? "OPTIMIZED" : "SSR/SSG"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-black-ink light:bg-white-text border border-border-token">
                <div className="font-mono text-[9px] text-ink-muted">PAGE LOAD REDUCTION</div>
                <div className="font-serif-display tabular-nums-display text-3xl text-accent mt-1">
                  {beatIndex === 0 ? "Baseline" : beatIndex === 1 ? "~22%" : "~35%"}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-black-ink light:bg-white-text border border-border-token">
                <div className="font-mono text-[9px] text-ink-muted">API LATENCY CUT</div>
                <div className="font-serif-display tabular-nums-display text-3xl text-ink-strong mt-1">
                  {beatIndex === 0 ? "Queue" : beatIndex === 1 ? "Caching" : "~30%"}
                </div>
              </div>
            </div>

            <div className="px-3.5 py-2.5 rounded-xl bg-blue-mid/20 light:bg-blue-light/30 border border-accent/50 flex items-center justify-between">
              <span className="font-mono text-[10px] text-ink-strong">
                Super Admin · Bank Admin · Merchant
              </span>
              <span className="font-mono text-[10px] font-bold text-accent">
                {beatIndex === 2 ? "JSON-LD + CWV" : "PROTECTED"}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
