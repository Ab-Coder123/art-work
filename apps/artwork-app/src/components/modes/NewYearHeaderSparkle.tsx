"use client";

import React from "react";

const STAR_SLOTS = Array.from({ length: 14 }, (_, i) => ({
  x: (i + 0.5) * (1200 / 14),
  y: i % 2 === 0 ? 7 : 12,
  scale: i % 3 === 0 ? 1.15 : 0.85,
  delay: `${(i % 4) * 0.45}s`,
  color: i % 2 === 0 ? "#dcb858" : "#FDE047",
}));

/**
 * Luxury champagne-gold twinkling star strip beneath StudioHeader for New Year Mode.
 */
export function NewYearHeaderSparkle() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 right-0 -bottom-3.5 h-4 overflow-hidden select-none z-40"
    >
      <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-yellow-400 to-transparent opacity-80" />
      <svg viewBox="0 0 1200 20" preserveAspectRatio="none" className="w-full h-full -mt-0.5">
        {STAR_SLOTS.map((s, idx) => (
          <g
            key={idx}
            transform={`translate(${s.x}, ${s.y}) scale(${s.scale})`}
            className="christmas-bulb-twinkle"
            style={{ animationDelay: s.delay }}
          >
            <path
              d="M0,-6 L1.6,-1.6 L6,0 L1.6,1.6 L0,6 L-1.6,1.6 L-6,0 L-1.6,-1.6 Z"
              fill={s.color}
              style={{ filter: `drop-shadow(0 0 4px ${s.color})` }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
