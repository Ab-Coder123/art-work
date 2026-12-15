"use client";

import React from "react";

/**
 * Clean vector Santa hat tilted playfully over the corner of the Art Work navbar logo.
 */
export function ChristmasSantaHat() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className="pointer-events-none absolute -top-2.5 -right-2 rtl:-right-auto rtl:-left-2 w-7 h-7 sm:w-8 sm:h-8 rotate-12 rtl:-rotate-12 rtl:-scale-x-100 drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)] z-20"
    >
      {/* Crimson hat body */}
      <path
        d="M12 40 C16 18, 34 10, 50 18 C46 22, 43 26, 46 34 L12 40 Z"
        fill="#D91E36"
        stroke="#111111"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Highlight */}
      <path
        d="M20 32 C23 21, 32 16, 41 19"
        fill="none"
        stroke="#FF6B81"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* White pom-pom */}
      <circle
        cx="51"
        cy="21"
        r="6.2"
        fill="#FFFFFF"
        stroke="#111111"
        strokeWidth="2.2"
      />
      {/* Fluffy white brim */}
      <rect
        x="8"
        y="35"
        width="39"
        height="11"
        rx="5.5"
        transform="rotate(-8 27 40)"
        fill="#FFFFFF"
        stroke="#111111"
        strokeWidth="2.4"
      />
    </svg>
  );
}
