"use client";

import { useEffect } from "react";

interface VideoLightboxProps {
  kind: string;
  title: string;
  videoSrc: string;
  posterSrc: string;
  summary?: string;
  onClose: () => void;
}

/**
 * Shared fullscreen video preview modal reused by WorkStudio and CoreProjects.
 */
export default function VideoLightbox({
  kind,
  title,
  videoSrc,
  posterSrc,
  summary,
  onClose,
}: VideoLightboxProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-200 bg-black-page/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-10"
      role="dialog"
      aria-modal="true"
      aria-label={`Fullscreen preview: ${title}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="font-mono-label text-blue-main">{kind}</div>
            <h4 className="font-serif-display text-2xl sm:text-4xl text-white-pure mt-1">
              {title}
            </h4>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-white/20 font-mono-label text-white-text hover:border-blue-main hover:text-blue-main transition-colors cursor-pointer"
          >
            Close ×
          </button>
        </div>

        <div className="rounded-2xl overflow-hidden border border-white/15 bg-black-panel shadow-2xl aspect-video">
          <video
            src={videoSrc}
            poster={posterSrc}
            controls
            autoPlay
            loop
            playsInline
            className="w-full h-full object-cover"
          />
        </div>

        {summary && <p className="text-sm text-white-dim">{summary}</p>}
      </div>
    </div>
  );
}
