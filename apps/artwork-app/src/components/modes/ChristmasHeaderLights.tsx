"use client";

import React from "react";

const BULB_PALETTE = ["#dcb858", "#E11D48", "#10B981", "#F59E0B"];

const BULB_SLOTS = Array.from({ length: 18 }, (_, i) => {
  const x = (i + 0.5) * (1200 / 18);
  const sag = Math.sin((i % 3) * (Math.PI / 2)) * 5;
  return {
    x,
    y: 6 + sag,
    color: BULB_PALETTE[i % BULB_PALETTE.length],
    delaySec: (i % 4) * 0.55,
  };
});

/**
 * Ultra-lightweight SVG/CSS festive fairy lights draped cleanly along the bottom edge of StudioHeader.
 */
export function ChristmasHeaderLights() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 right-0 -bottom-3 h-4 overflow-hidden select-none z-40"
    >
      <svg
        viewBox="0 0 1200 20"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        <path
          d="M0,2 Q100,12 200,3 T400,3 T600,3 T800,3 T1000,3 T1200,2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          className="text-black/30 dark:text-zinc-600/80"
        />
        {BULB_SLOTS.map((bulb, idx) => (
          <g key={idx} transform={`translate(${bulb.x}, ${bulb.y})`}>
            <rect
              x="-2"
              y="-3"
              width="4"
              height="3.5"
              rx="0.8"
              className="fill-zinc-700 dark:fill-zinc-500"
            />
            <ellipse
              cx="0"
              cy="4"
              rx="3.4"
              ry="4.8"
              fill={bulb.color}
              className="christmas-bulb-twinkle"
              style={{
                animationDelay: `${bulb.delaySec}s`,
                filter: `drop-shadow(0 0 4px ${bulb.color})`,
              }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
