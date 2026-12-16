interface BrandMarkProps {
  size?: number;
  animate?: boolean;
  className?: string;
}

/**
 * Geometric SV monogram crest synced to Obsidian/Ivory & Blazer Blue theme tokens.
 */
export default function BrandMark({
  size = 88,
  animate = false,
  className = "",
}: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <rect
        x="20"
        y="20"
        width="472"
        height="472"
        rx="116"
        fill="var(--surface-panel)"
        stroke="var(--accent-blue)"
        strokeOpacity="0.35"
        strokeWidth="10"
      />
      <circle
        cx="256"
        cy="256"
        r="204"
        fill="none"
        stroke="var(--accent-blue)"
        strokeWidth="5"
        strokeOpacity="0.45"
        strokeDasharray={animate ? "320 960" : undefined}
        strokeLinecap="round"
        className={animate ? "origin-center animate-[spin_2.4s_linear_infinite]" : undefined}
      />
      <text
        x="152"
        y="344"
        textAnchor="middle"
        fill="var(--ink-strong)"
        style={{
          fontFamily: "var(--font-serif-display), Georgia, serif",
          fontWeight: 700,
          fontSize: "252px",
        }}
      >
        S
      </text>
      <path
        d="M 276 172 L 336 336 L 396 172"
        fill="none"
        stroke="var(--accent-blue)"
        strokeWidth="40"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="404"
        cy="128"
        r="20"
        fill="var(--accent-blue-bright)"
        className={animate ? "animate-pulse" : undefined}
      />
    </svg>
  );
}
