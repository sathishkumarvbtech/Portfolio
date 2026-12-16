"use client";

interface PillButtonProps {
  label: string;
  onClick: () => void;
  arrowTone?: "ink" | "blue";
  size?: "md" | "lg";
}

/**
 * Reusable high-contrast pill button with a round ink or blazer-blue arrow badge.
 */
export default function PillButton({
  label,
  onClick,
  arrowTone = "ink",
  size = "lg",
}: PillButtonProps) {
  const arrowBg = arrowTone === "blue" ? "bg-blue-mid text-white-pure" : "bg-surface text-ink-strong";
  const padClasses =
    size === "md"
      ? "gap-2.5 pl-4 pr-1.5 py-1.5 sm:pl-5 sm:pr-2 sm:py-2"
      : "gap-3 pl-5 pr-2 py-2";
  const textClasses = size === "md" ? "text-sm sm:text-lg" : "text-lg sm:text-[19px]";
  const badgeClasses = size === "md" ? "w-6 h-6 sm:w-7 sm:h-7 text-xs" : "w-8 h-8 text-sm";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex items-center rounded-full bg-ink-strong text-surface shadow-[0_12px_32px_rgba(0,0,0,0.28)] hover:opacity-90 transition-all cursor-pointer ${padClasses}`}
    >
      <span className={`font-serif-display leading-none tracking-tight ${textClasses}`}>
        {label}
      </span>
      <span
        className={`rounded-full flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${arrowBg} ${badgeClasses}`}
        aria-hidden="true"
      >
        ↗
      </span>
    </button>
  );
}
