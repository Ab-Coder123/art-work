"use client";

import React from "react";
import type { ChristmasLightsSize } from "@art-work/types";

interface BulbSpec {
  t: number;
  dy: number;
  angle: number;
  color: string;
  core: string;
  glow: string;
  delaySec: number;
}

const SWAG_WIDTH = 320;
const SWAG_HEIGHT = 54;

/** Catenary curve y(t) along a 320px seamless garland swag */
function swagY(t: number): number {
  return 7 + Math.sin(Math.PI * t) * 15;
}

/** Precomputed lush pine needle clusters along the garland curve (deterministic for SSR/CSR parity) */
const NEEDLE_CLUSTERS = Array.from({ length: 34 }, (_, idx) => {
  const t = (idx + 0.5) / 34;
  const cx = t * SWAG_WIDTH;
  const cy = swagY(t);
  const spreadDir = idx % 2 === 0 ? 1 : -1;
  const tilt = ((idx * 37) % 24) - 12;
  const hasFrost = idx % 4 === 0;
  return { cx, cy, spreadDir, tilt, hasFrost, idx };
});

const PINECONES = [
  { t: 0.27, dy: 5, rot: -18, scale: 0.95 },
  { t: 0.76, dy: 4, rot: 20, scale: 0.9 },
];

const HOLLY_CLUSTERS = [
  { t: 0.13, dy: 2 },
  { t: 0.5, dy: 4 },
  { t: 0.89, dy: 2 },
];

const BULB_SPECS: BulbSpec[] = [
  { t: 0.08, dy: 3, angle: -24, color: "#FBBF24", core: "#FEF9C3", glow: "rgba(251,191,36,0.92)", delaySec: 0 },
  { t: 0.22, dy: 7, angle: 18, color: "#F43F5E", core: "#FFE4E6", glow: "rgba(244,63,94,0.92)", delaySec: 0.55 },
  { t: 0.38, dy: 6, angle: -20, color: "#3B82F6", core: "#DBEAFE", glow: "rgba(59,130,246,0.95)", delaySec: 1.1 },
  { t: 0.55, dy: 8, angle: 16, color: "#10B981", core: "#D1FAE5", glow: "rgba(16,185,129,0.92)", delaySec: 1.65 },
  { t: 0.71, dy: 6, angle: -18, color: "#FBBF24", core: "#FEF9C3", glow: "rgba(251,191,36,0.92)", delaySec: 0.35 },
  { t: 0.86, dy: 5, angle: 22, color: "#F43F5E", core: "#FFE4E6", glow: "rgba(244,63,94,0.92)", delaySec: 0.95 },
];

const SIZE_PRESETS: Record<
  ChristmasLightsSize,
  {
    tileWidth: number;
    tileHeight: number;
    bottomOffsetClass: string;
    tileCount: number;
  }
> = {
  sm: {
    tileWidth: 240,
    tileHeight: 40,
    bottomOffsetClass: "-bottom-[26px]",
    tileCount: 10,
  },
  md: {
    tileWidth: 300,
    tileHeight: 50,
    bottomOffsetClass: "-bottom-[34px]",
    tileCount: 8,
  },
  lg: {
    tileWidth: 360,
    tileHeight: 60,
    bottomOffsetClass: "-bottom-[42px]",
    tileCount: 7,
  },
};

function PineGarlandSwag({
  width,
  height,
  swagIndex,
}: {
  width: number;
  height: number;
  swagIndex: number;
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${SWAG_WIDTH} ${SWAG_HEIGHT}`}
      fill="none"
      className="shrink-0 overflow-visible"
      aria-hidden="true"
    >
      {/* 1. Deep Shadow Evergreen Core Rope */}
      <path
        d="M -6,7 Q 160,30 326,7"
        stroke="#072716"
        strokeWidth="12"
        strokeLinecap="round"
        opacity="0.92"
      />
      <path
        d="M -6,7 Q 160,30 326,7"
        stroke="#104224"
        strokeWidth="8"
        strokeLinecap="round"
      />

      {/* 2. Layered Pine Needle Sprays (Back Dark -> Mid Emerald -> Front Frosted) */}
      {NEEDLE_CLUSTERS.map(({ cx, cy, spreadDir, tilt, hasFrost, idx }) => (
        <g key={idx} transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${tilt})`}>
          {/* Dark evergreen back fan */}
          <path
            d={`M0,0 L${-9},${-7 * spreadDir} M0,0 L${-4},${-11 * spreadDir} M0,0 L${4},${-11 * spreadDir} M0,0 L${10},${-7 * spreadDir} M0,0 L${-8},${9 * spreadDir} M0,0 L${0},${12 * spreadDir} M0,0 L${8},${9 * spreadDir}`}
            stroke="#0b3b20"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          {/* Rich spruce mid needles */}
          <path
            d={`M0,0 L${-7},${-9 * spreadDir} M0,0 L${1},${-10 * spreadDir} M0,0 L${8},${-8 * spreadDir} M0,0 L${-6},${10 * spreadDir} M0,0 L${5},${10 * spreadDir}`}
            stroke="#166534"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          {/* Bright fir highlights */}
          <path
            d={`M0,0 L${-4},${-8 * spreadDir} M0,0 L${6},${-6 * spreadDir} M0,0 L${-3},${8 * spreadDir} M0,0 L${4},${7 * spreadDir}`}
            stroke="#22864a"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Soft winter frost dust on select pine tips */}
          {hasFrost && (
            <path
              d={`M${-4},${-8 * spreadDir} L${-5.5},${-10 * spreadDir} M${4},${8 * spreadDir} L${5.5},${10 * spreadDir}`}
              stroke="rgba(240, 249, 255, 0.72)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          )}
        </g>
      ))}

      {/* 3. Dark Twisted Fairy-Light Wire Weaving Through Branches */}
      <path
        d="M 0,6 C 50,18 90,12 160,22 C 230,30 270,12 320,6"
        stroke="#111827"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* 4. Miniature Detailed Pinecones */}
      {PINECONES.map((cone, idx) => {
        const cx = cone.t * SWAG_WIDTH;
        const cy = swagY(cone.t) + cone.dy;
        return (
          <g
            key={idx}
            transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${cone.rot}) scale(${cone.scale})`}
          >
            <ellipse cx="0" cy="0" rx="5.2" ry="7.2" fill="#4a2812" />
            <ellipse cx="0" cy="-0.5" rx="4.2" ry="6" fill="#6b3b1c" />
            {/* Cone scale texture */}
            <path
              d="M-3,-3 Q0,-1 3,-3 M-4,0 Q0,2.5 4,0 M-3.2,3 Q0,5 3.2,3"
              stroke="#a16236"
              strokeWidth="1.05"
              strokeLinecap="round"
            />
            {/* Tiny frost edge on cone */}
            <path
              d="M-2.2,-4.5 Q0,-3.5 2.2,-4.5"
              stroke="rgba(255,255,255,0.65)"
              strokeWidth="0.9"
              strokeLinecap="round"
            />
          </g>
        );
      })}

      {/* 5. Glossy Red Holly Berry Clusters */}
      {HOLLY_CLUSTERS.map((cluster, idx) => {
        const cx = cluster.t * SWAG_WIDTH;
        const cy = swagY(cluster.t) + cluster.dy;
        return (
          <g key={idx} transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`}>
            <circle cx="-2.8" cy="1.2" r="2.7" fill="#b91c1c" />
            <circle cx="2.6" cy="1.4" r="2.6" fill="#dc2626" />
            <circle cx="0" cy="-2.2" r="2.8" fill="#ef4444" />
            {/* Gloss highlights */}
            <circle cx="-3.4" cy="0.3" r="0.8" fill="#fecaca" />
            <circle cx="2" cy="0.5" r="0.8" fill="#fecaca" />
            <circle cx="-0.7" cy="-3" r="0.9" fill="#ffffff" opacity="0.9" />
          </g>
        );
      })}

      {/* 6. Glowing Multicolored C9 Christmas Bulbs Nestled in the Pine Boughs */}
      {BULB_SPECS.map((bulb, idx) => {
        const cx = bulb.t * SWAG_WIDTH;
        const cy = swagY(bulb.t) + bulb.dy;
        const delay = bulb.delaySec + (swagIndex % 3) * 0.35;
        return (
          <g
            key={idx}
            transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${bulb.angle})`}
          >
            {/* Radiant ambient light halo */}
            <circle
              cx="0"
              cy="6"
              r="11.5"
              fill={bulb.glow}
              opacity="0.32"
              className="christmas-bulb-twinkle"
              style={{
                animationDelay: `${delay}s`,
                filter: "blur(4px)",
              }}
            />
            {/* Dark green bulb socket */}
            <rect x="-2.1" y="-1" width="4.2" height="3.2" rx="0.8" fill="#18221d" />
            {/* C9 glowing teardrop glass */}
            <path
              d="M -2.5,2 C -4.2,5.5 -3.4,10.2 0,12 C 3.4,10.2 4.2,5.5 2.5,2 Z"
              fill={bulb.color}
              className="christmas-bulb-twinkle"
              style={{
                animationDelay: `${delay}s`,
                filter: `drop-shadow(0 0 4px ${bulb.color}) drop-shadow(0 0 9px ${bulb.glow})`,
              }}
            />
            {/* Bright hot filament core */}
            <ellipse
              cx="-0.3"
              cy="6.3"
              rx="1.35"
              ry="2.6"
              fill={bulb.core}
              opacity="0.92"
              className="christmas-bulb-twinkle"
              style={{ animationDelay: `${delay}s` }}
            />
          </g>
        );
      })}
    </svg>
  );
}

export interface ChristmasHeaderLightsProps {
  size?: ChristmasLightsSize;
}

/**
 * Lush festive evergreen pine garland with pinecones, red holly berries,
 * frosted tips, and glowing multicolored C9 Christmas lights draped along StudioHeader.
 */
export function ChristmasHeaderLights({ size = "md" }: ChristmasHeaderLightsProps) {
  const preset = SIZE_PRESETS[size] ?? SIZE_PRESETS.md;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute left-0 right-0 ${preset.bottomOffsetClass} select-none z-40 overflow-x-clip overflow-y-visible`}
      style={{ height: `${preset.tileHeight}px` }}
    >
      <div className="flex items-start flex-nowrap w-max min-w-full">
        {Array.from({ length: preset.tileCount }, (_, idx) => (
          <PineGarlandSwag
            key={idx}
            width={preset.tileWidth}
            height={preset.tileHeight}
            swagIndex={idx}
          />
        ))}
      </div>
    </div>
  );
}
