"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { CoreProject } from "@/types";
import { PillButton } from "@/components/common";
import BrowserMockWindow from "./BrowserMockWindow";

export default function ProjectActions({ project }: { project: CoreProject }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <PillButton
        label="Try Interactive Demo"
        arrowTone="blue"
        size="md"
        onClick={() => {
          setStep(0);
          dialog.current?.showModal();
        }}
      />
      {project.mockType === "cloud" && (
        <Link href="/case-studies/cloud-portals" className="text-sm underline underline-offset-4 hover:text-accent">
          Case study ↗
        </Link>
      )}
      <dialog
        ref={dialog}
        aria-label={project.title + " simulation"}
        data-lenis-prevent=""
        className="m-auto max-h-[90dvh] w-[94vw] max-w-2xl overflow-auto rounded-2xl bg-surface p-4 sm:p-6 text-ink backdrop:bg-black/80"
      >
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-serif-display text-2xl">{project.title} · Simulation</h4>
          <button className="cursor-pointer p-2" onClick={() => dialog.current?.close()}>Close ×</button>
        </div>
        <BrowserMockWindow project={project} beatIndex={step} />
        <div className="relative my-4 flex flex-wrap gap-2">
          {project.beats.map(({ label }, index) => (
            <button key={label} aria-pressed={step === index} onClick={() => setStep(index)}
              className="cursor-pointer rounded-full border border-border-token px-3 py-2 text-sm aria-pressed:bg-ink-strong aria-pressed:text-surface">
              {label}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="relative min-h-20">{project.beats[step].text}</p>
      </dialog>
    </div>
  );
}
