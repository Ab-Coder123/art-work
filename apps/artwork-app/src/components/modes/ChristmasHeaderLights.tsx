"use client";

import React, { useMemo } from "react";
import type { ChristmasLightsSize } from "@art-work/types";

const BULB_PALETTE = [
  { color: "#FACC15", glow: "rgba(250, 204, 21, 0.85)" }, // Warm Gold
  { color: "#F43F5E", glow: "rgba(244, 63, 94, 0.85)" },  // Festive Crimson
  { color: "#10B981", glow: "rgba(16, 185, 129, 0.85)" }, // Pine Emerald
  { color: "#FB923C", glow: "rgba(251, 146, 60, 0.85)" }, // Cozy Amber
];

const SIZE_PRESETS: Record<
  ChristmasLightsSize,
  {
    count: number;
    sagPx: number;
    containerClass: string;
    capClass: string;
    bulbClass: string;
    haloClass: string;
    specularClass: string;
    innerShadow: string;
    outerShadow: string;
  }
> = {
  sm: {
    count: 20,
    sagPx: 3,
    containerClass: "-bottom-3.5 sm:-bottom-4 h-5",
    capClass: "w-1 h-[3px]",
    bulbClass: "w-1.5 h-2 sm:w-[7px] sm:h-[9.5px]",
    haloClass: "top-0.5 w-4 h-4 blur-[5px]",
    specularClass: "top-[1.5px] left-[1.5px] w-[2px] h-1",
    innerShadow: "0 0 4px 1px",
    outerShadow: "0 0 9px 2px",
  },
  md: {
    count: 18,
    sagPx: 4,
    containerClass: "-bottom-4 sm:-bottom-[18px] h-6",
    capClass: "w-1.5 h-1",
    bulbClass: "w-2 h-2.5 sm:w-[9px] sm:h-3",
    haloClass: "top-1 w-5 h-5 sm:w-6 sm:h-6 blur-[6px]",
    specularClass: "top-0.5 left-[2px] w-[2.5px] h-1.5",
    innerShadow: "0 0 6px 1.5px",
    outerShadow: "0 0 13px 3px",
  },
  lg: {
    count: 15,
    sagPx: 5,
    containerClass: "-bottom-5 sm:-bottom-6 h-7 sm:h-8",
    capClass: "w-2 h-1.5",
    bulbClass: "w-2.5 h-3.5 sm:w-3 sm:h-4",
    haloClass: "top-1.5 w-7 h-7 sm:w-8 sm:h-8 blur-[8px]",
    specularClass: "top-1 left-0.5 w-[3px] h-2",
    innerShadow: "0 0 8px 2px",
    outerShadow: "0 0 16px 4.5px",
  },
};

export interface ChristmasHeaderLightsProps {
  size?: ChristmasLightsSize;
}

/**
 * Festive fairy lights draped cleanly along the bottom edge of StudioHeader
 * with configurable bulb size (sm / md / lg) and rich warm ambient glow.
 */
export function ChristmasHeaderLights({ size = "md" }: ChristmasHeaderLightsProps) {
  const preset = SIZE_PRESETS[size] ?? SIZE_PRESETS.md;

  const bulbSlots = useMemo(
    () =>
      Array.from({ length: preset.count }, (_, i) => {
        const palette = BULB_PALETTE[i % BULB_PALETTE.length];
        const dropOffsetPx = Math.round(Math.sin(((i % 4) / 3) * Math.PI) * preset.sagPx);
        return {
          color: palette.color,
          glow: palette.glow,
          dropOffsetPx,
          delaySec: (i % 4) * 0.55,
          hideOnMobile: i % 2 === 1,
        };
      }),
    [preset.count, preset.sagPx]
  );

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute left-0 right-0 ${preset.containerClass} overflow-visible select-none z-40`}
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
        {bulbSlots.map((bulb, idx) => (
          <div
            key={idx}
            className={`${bulb.hideOnMobile ? "hidden sm:flex" : "flex"} flex-col items-center relative`}
            style={{ marginTop: `${1 + bulb.dropOffsetPx}px` }}
          >
            {/* Socket cap */}
            <span
              className={`${preset.capClass} rounded-t-[2px] bg-zinc-700 dark:bg-zinc-400 border-b border-black/30 z-10`}
            />

            {/* Soft ambient radial light halo */}
            <span
              className={`christmas-bulb-twinkle absolute ${preset.haloClass} rounded-full pointer-events-none`}
              style={{
                backgroundColor: bulb.glow,
                opacity: 0.65,
                animationDelay: `${bulb.delaySec}s`,
              }}
            />

            {/* Teardrop glass bulb */}
            <span
              className={`christmas-bulb-twinkle relative ${preset.bulbClass} rounded-b-full rounded-t-[45%] z-10`}
              style={{
                backgroundColor: bulb.color,
                animationDelay: `${bulb.delaySec}s`,
                boxShadow: `${preset.innerShadow} ${bulb.color}, ${preset.outerShadow} ${bulb.glow}`,
              }}
            >
              {/* Inner glass filament specular highlight */}
              <span
                className={`absolute ${preset.specularClass} rounded-full bg-white/80`}
              />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
