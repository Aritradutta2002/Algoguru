"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * The AlgoGuru search mark: a restrained jewel-toned gradient tile holding a
 * high-contrast magnifier with a subtle four-point sparkle.
 *
 * Everything is authored in a 24x24 viewBox and scaled with `size`, so one
 * definition serves the header trigger and the palette.
 */
export function SearchMark({ size = 24, className }: { size?: number; className?: string }) {
  // React 18's useId() returns ":r0:" — colons are illegal in a `url(#id)`
  // paint reference, which silently kills the gradient. Strip everything that
  // is not URL-safe.
  const rawId = useId();
  const gradientId = `algoguru-search-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0", className)}
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="24"
          y2="24"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" style={{ stopColor: "hsl(var(--primary) / 0.22)" }} />
          <stop offset="100%" style={{ stopColor: "hsl(var(--primary) / 0.08)" }} />
        </linearGradient>
      </defs>

      <rect x="0.75" y="0.75" width="22.5" height="22.5" rx="6.5" fill={`url(#${gradientId})`} />
      <rect
        x="0.75"
        y="0.75"
        width="22.5"
        height="22.5"
        rx="6.5"
        stroke="hsl(var(--primary) / 0.38)"
        strokeWidth="1"
      />

      {/* Magnifier */}
      <circle
        cx="10.7"
        cy="12.3"
        r="4.3"
        stroke="hsl(var(--primary))"
        strokeWidth="1.85"
      />
      <path
        d="M14 15.6 17.3 18.9"
        stroke="hsl(var(--primary))"
        strokeWidth="1.85"
        strokeLinecap="round"
      />

      {/* Subtle sparkle accent */}
      <path
        d="M17.4 4.1Q17.4 7.1 20.4 7.1Q17.4 7.1 17.4 10.1Q17.4 7.1 14.4 7.1Q17.4 7.1 17.4 4.1Z"
        fill="hsl(var(--primary))"
        fillOpacity="0.9"
      />
    </svg>
  );
}
