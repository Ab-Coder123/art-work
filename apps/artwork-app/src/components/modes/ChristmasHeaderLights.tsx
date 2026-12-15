"use client";

import React from "react";

const BULB_PALETTE = [
  { color: "#FACC15", glow: "rgba(250, 204, 21, 0.85)" }, // Warm Gold
  { color: "#F43F5E", glow: "rgba(244, 63, 94, 0.85)" },  // Festive Crimson
  { color: "#10B981", glow: "rgba(16, 185, 129, 0.85)" }, // Pine Emerald
  { color: "#FB923C", glow: "rgba(251, 146, 60, 0.85)" }, // Cozy Amber
];

const BULB_SLOTS = Array.from({ length: 18 }, (_, i) => {
  const palette = BULB_PALETTE[i % BULB_PALETTE.length];
  const dropOffsetPx = Math.round(Math.sin(((i % 4) / 3) * Math.PI) * 4);
  return {
    color: palette.color,
    glow: palette.glow,
    dropOffsetPx,
    delaySec: (i % 4) * 0.55,
    hideOnMobile: i % 2 === 1,
  };
});

/**
 * Festive fairy lights draped cleanly along the bottom edge of StudioHeader
 * with sleek rounded glass bulbs and rich warm ambient glow.
 */
export function ChristmasHeaderLights() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 right-0 -bottom-4 sm:-bottom-[18px] h-6 overflow-visible select-none z-40"
    >
      {/* Draped dark cord */}
      <svg
        viewBox="0 0 1200 14"
        preserveAspectRatio="none"
        className="absolute top-0 left-0 w-full h-3"
      >
        <path
          d="M0,2 Q150,11 300,3 T600,3 T900,3 T1200,2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          className="text-black/40 dark:text-zinc-500/80"
        />
      </svg>

      {/* Non-distorted glowing bulbs with ambient halo */}
      <div className="relative w-full h-full flex items-start justify-around px-3 sm:px-6">
        {BULB_SLOTS.map((bulb, idx) => (
          <div
            key={idx}
            className={`${bulb.hideOnMobile ? "hidden sm:flex" : "flex"} flex-col items-center relative`}
            style={{ marginTop: `${1 + bulb.dropOffsetPx}px` }}
          >
            {/* Socket cap */}
            <span className="w-1.5 h-1 rounded-t-[2px] bg-zinc-700 dark:bg-zinc-400 border-b border-black/30 z-10" />

            {/* Soft ambient radial light halo */}
            <span
              className="christmas-bulb-twinkle absolute top-1 w-5 h-5 sm:w-6 sm:h-6 rounded-full blur-[6px] pointer-events-none"
              style={{
                backgroundColor: bulb.glow,
                opacity: 0.65,
                animationDelay: `${bulb.delaySec}s`,
              }}
            />

            {/* Teardrop glass bulb */}
            <span
              className="christmas-bulb-twinkle relative w-2 h-2.5 sm:w-[9px] sm:h-3 rounded-b-full rounded-t-[45%] z-10"
              style={{
                backgroundColor: bulb.color,
                animationDelay: `${bulb.delaySec}s`,
                boxShadow: `0 0 6px 1.5px ${bulb.color}, 0 0 13px 3px ${bulb.glow}`,
              }}
            >
              {/* Inner glass filament specular highlight */}
              <span className="absolute top-0.5 left-[2px] w-[2.5px] h-1.5 rounded-full bg-white/80" />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
