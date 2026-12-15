"use client";

import React from "react";

const LANTERN_POSITIONS = [
  { left: "6%", height: 42, delay: "0s" },
  { left: "16%", height: 28, delay: "0.8s" },
  { left: "84%", height: 30, delay: "0.4s" },
  { left: "93%", height: 44, delay: "1.1s" },
];

/**
 * Warm golden hanging Ramadan lanterns (Fanous) & fine geometric gold trim along StudioHeader.
 */
export function RamadanHeaderLanterns() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 right-0 -bottom-12 h-12 overflow-visible select-none z-40"
    >
      {/* Subtle Golden Border Shimmer */}
      <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-amber-400/80 to-transparent" />

      {LANTERN_POSITIONS.map((item, idx) => (
        <div
          key={idx}
          style={{ left: item.left, animationDelay: item.delay }}
          className="ramadan-lantern-sway absolute top-0 origin-top hidden sm:flex flex-col items-center"
        >
          <div
            className="w-[1.5px] bg-amber-500/75 dark:bg-amber-300/70"
            style={{ height: `${Math.max(10, item.height - 22)}px` }}
          />
          <svg
            viewBox="0 0 36 44"
            className="w-6 h-7 -mt-0.5 drop-shadow-[0_0_8px_rgba(245,158,11,0.75)]"
          >
            {/* Lantern cap */}
            <path d="M13,5 L23,5 L26,11 L10,11 Z" fill="#b45309" stroke="#111" strokeWidth="1.4" />
            <circle cx="18" cy="3.5" r="2.2" fill="#dcb858" stroke="#111" strokeWidth="1.2" />
            {/* Glowing lantern glass */}
            <path
              d="M10,11 L26,11 L29,26 L23,35 L13,35 L7,26 Z"
              fill="#fde68a"
              stroke="#92400e"
              strokeWidth="1.5"
              className="christmas-bulb-twinkle"
            />
            {/* Inner flame */}
            <ellipse cx="18" cy="23" rx="3.5" ry="6" fill="#f59e0b" />
            <ellipse cx="18" cy="24" rx="1.6" ry="3.2" fill="#ffffff" opacity="0.9" />
            {/* Base */}
            <path d="M12,35 L24,35 L21,40 L15,40 Z" fill="#b45309" stroke="#111" strokeWidth="1.3" />
          </svg>
        </div>
      ))}
    </div>
  );
}
