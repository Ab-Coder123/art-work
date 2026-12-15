"use client";

import React from "react";

/**
 * Golden crescent moon + twinkling star resting on the Art Work navbar logo for Ramadan Mode.
 */
export function RamadanLogoCrescent() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className="pointer-events-none absolute -top-2 -right-2 rtl:-right-auto rtl:-left-2 w-6 h-6 sm:w-7 sm:h-7 drop-shadow-[0_0_6px_rgba(220,184,88,0.85)] z-20"
    >
      <path
        d="M38 10 A20 20 0 1 0 54 42 A15.5 15.5 0 1 1 38 10 Z"
        fill="#dcb858"
        stroke="#111111"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <polygon
        points="47,16 49,21 54,21 50,24 51.5,29 47,26 42.5,29 44,24 40,21 45,21"
        fill="#FEF08A"
        stroke="#111111"
        strokeWidth="1.4"
        className="christmas-bulb-twinkle"
      />
    </svg>
  );
}
