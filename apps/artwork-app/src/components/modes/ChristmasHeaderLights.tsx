"use client";

import React from "react";

const BULB_PALETTE = [
  { color: "#FACC15", glow: "rgba(250, 204, 21, 0.85)" }, // Warm Gold
  { color: "#F43F5E", glow: "rgba(244, 63, 94, 0.85)" },  // Festive Crimson
  { color: "#10B981", glow: "rgba(16, 185, 129, 0.85)" }, // Pine Emerald
  { color: "#FB923C", glow: "rgba(251, 146, 60, 0.85)" }, // Cozy Amber
];

const BULB_SLOTS = Array.from({ length: 16 }, (_, i) => {
  const palette = BULB_PALETTE[i % BULB_PALETTE.length];
  const dropOffsetPx = Math.round(Math.sin(((i % 4) / 3) * Math.PI) * 6);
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
 * with larger rounded glass bulbs and rich multi-layered ambient glow.
 */
export function ChristmasHeaderLights() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 right-0 -bottom-6 sm:-bottom-7 h-8 sm:h-9 overflow-visible select-none z-40"
    >
      {/* Draped dark cord */}
      <svg
        viewBox="0 0 1200 18"
        preserveAspectRatio="none"
        className="absolute top-0 left-0 w-full h-4"
      >
        <path
          d="M0,2 Q150,14 300,3 T600,3 T900,3 T1200,2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          className="text-black/45 dark:text-zinc-500/85"
        />
      </svg>

      {/* Non-distorted glowing bulbs with ambient halo */}
      <div className="relative w-full h-full flex items-start justify-around px-3 sm:px-6">
        {BULB_SLOTS.map((bulb, idx) => (
          <div
            key={idx}
            className={`${bulb.hideOnMobile ? "hidden sm:flex" : "flex"} flex-col items-center relative`}
            style={{ marginTop: `${2 + bulb.dropOffsetPx}px` }}
          >
            {/* Socket cap */}
            <span className="w-2 h-1.5 rounded-t-[2px] bg-zinc-700 dark:bg-zinc-400 border-b border-black/30 z-10" />

            {/* Soft ambient radial light halo */}
            <span
              className="christmas-bulb-twinkle absolute top-1.5 w-8 h-8 sm:w-9 sm:h-9 rounded-full blur-md pointer-events-none"
              style={{
                backgroundColor: bulb.glow,
                opacity: 0.72,
                animationDelay: `${bulb.delaySec}s`,
              }}
            />

            {/* Teardrop glass bulb */}
            <span
              className="christmas-bulb-twinkle relative w-3 h-4 sm:w-3.5 sm:h-[19px] rounded-b-full rounded-t-[45%] z-10"
              style={{
                backgroundColor: bulb.color,
                animationDelay: `${bulb.delaySec}s`,
                boxShadow: `0 0 8px 2px ${bulb.color}, 0 0 18px 5px ${bulb.glow}`,
              }}
            >
              {/* Inner glass filament specular highlight */}
              <span className="absolute top-1 left-0.5 w-1 h-2 rounded-full bg-white/80 blur-[0.3px]" />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
