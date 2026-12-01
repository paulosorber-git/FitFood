import React from "react";

/**
 * Fitfood mark: a race bib (orange tile with four safety-pin holes) carrying
 * the open 240° calorie arc from the dashboard. Colours follow the theme tokens.
 */
export function FitfoodMark({
  size = 32,
  className = "",
  title,
}: {
  size?: number;
  className?: string;
  title?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <rect width="512" height="512" rx="72" fill="var(--bib)" />
      <circle cx="88" cy="88" r="16" fill="var(--bib-foreground)" />
      <circle cx="424" cy="88" r="16" fill="var(--bib-foreground)" />
      <circle cx="88" cy="424" r="16" fill="var(--bib-foreground)" />
      <circle cx="424" cy="424" r="16" fill="var(--bib-foreground)" />
      <path
        d="M145.15 350 A128 128 0 1 1 366.85 350"
        fill="none"
        stroke="var(--bib-foreground)"
        strokeOpacity="0.2"
        strokeWidth="56"
      />
      <path
        d="M145.15 350 A128 128 0 0 1 354.05 203.7"
        fill="none"
        stroke="var(--bib-foreground)"
        strokeWidth="56"
      />
    </svg>
  );
}

/** Mark plus the "Fitfood" wordmark set in the bib face. */
export function FitfoodLogo({
  size = 32,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <FitfoodMark size={size} />
      <span className="font-display text-[1.75rem] font-black leading-none text-foreground">
        Fitfood
      </span>
    </span>
  );
}
