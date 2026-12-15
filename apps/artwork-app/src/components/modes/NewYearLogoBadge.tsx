"use client";

import React from "react";

interface NewYearLogoBadgeProps {
  yearLabel: string;
}

/**
 * Crisp golden celebratory year badge resting on the Art Work navbar logo for New Year Mode.
 */
export function NewYearLogoBadge({ yearLabel }: NewYearLogoBadgeProps) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -top-2 -right-3 rtl:-right-auto rtl:-left-3 px-1.5 py-0.5 rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 text-black border border-black font-headline font-black text-[9px] leading-none shadow-sm rotate-12 rtl:-rotate-12 z-20"
    >
      ✨ {yearLabel}
    </span>
  );
}
