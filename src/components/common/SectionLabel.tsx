"use client";

interface SectionLabelProps {
  text: string;
  className?: string;
  lineColor?: string;
  dotColor?: string;
}

export default function SectionLabel({
  text,
  className = "",
  lineColor,
  dotColor = "var(--accent-blue)",
}: SectionLabelProps) {
  return (
    <div className={`section-label ${className}`}>
      <span
        className="section-label-dot"
        style={{ backgroundColor: dotColor }}
        aria-hidden="true"
      />
      <span>{text}</span>
      <span
        className="section-label-line"
        style={lineColor ? { backgroundColor: lineColor } : undefined}
        aria-hidden="true"
      />
    </div>
  );
}
