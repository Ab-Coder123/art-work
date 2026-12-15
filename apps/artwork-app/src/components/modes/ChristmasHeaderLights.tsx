"use client";

import React from "react";
import type { ChristmasLightsSize } from "@art-work/types";

type BulbColorKey = "gold" | "red" | "blue" | "green";

interface BulbSpec {
  t: number;
  dy: number;
  angle: number;
  colorKey: BulbColorKey;
  color: string;
  delaySec: number;
}

const SWAG_WIDTH = 320;
const SWAG_HEIGHT = 60;

/** Catenary curve y(t) along a 320px seamless garland swag */
function swagY(t: number): number {
  return 9 + Math.sin(Math.PI * t) * 15;
}

/**
 * Pre-baked combined SVG path strings for all 34 pine needle sprays.
 * Reduces DOM nodes per swag from ~170 to just 4 <path> nodes (42x faster).
 */
function buildMergedNeedlePaths() {
  const dark: string[] = [];
  const mid: string[] = [];
  const bright: string[] = [];
  const frost: string[] = [];

  for (let idx = 0; idx < 34; idx++) {
    const t = (idx + 0.5) / 34;
    const cx = t * SWAG_WIDTH;
    const cy = swagY(t);
    const s = idx % 2 === 0 ? 1 : -1;
    const rad = ((((idx * 37) % 24) - 12) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    const seg = (x1: number, y1: number, x2: number, y2: number) => {
      const rx1 = (cx + x1 * cos - y1 * sin).toFixed(1);
      const ry1 = (cy + x1 * sin + y1 * cos).toFixed(1);
      const rx2 = (cx + x2 * cos - y2 * sin).toFixed(1);
      const ry2 = (cy + x2 * sin + y2 * cos).toFixed(1);
      return `M${rx1},${ry1}L${rx2},${ry2}`;
    };

    dark.push(
      seg(0, 0, -9, -7 * s),
      seg(0, 0, -4, -11 * s),
      seg(0, 0, 4, -11 * s),
      seg(0, 0, 10, -7 * s),
      seg(0, 0, -8, 9 * s),
      seg(0, 0, 0, 12 * s),
      seg(0, 0, 8, 9 * s)
    );
    mid.push(
      seg(0, 0, -7, -9 * s),
      seg(0, 0, 1, -10 * s),
      seg(0, 0, 8, -8 * s),
      seg(0, 0, -6, 10 * s),
      seg(0, 0, 5, 10 * s)
    );
    bright.push(
      seg(0, 0, -4, -8 * s),
      seg(0, 0, 6, -6 * s),
      seg(0, 0, -3, 8 * s),
      seg(0, 0, 4, 7 * s)
    );
    if (idx % 4 === 0) {
      frost.push(seg(-4, -8 * s, -5.5, -10 * s), seg(4, 8 * s, 5.5, 10 * s));
    }
  }

  return {
    darkPath: dark.join(""),
    midPath: mid.join(""),
    brightPath: bright.join(""),
    frostPath: frost.join(""),
  };
}

const NEEDLE_PATHS = buildMergedNeedlePaths();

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
  { t: 0.08, dy: 3, angle: -24, colorKey: "gold", color: "#FDE047", delaySec: 0 },
  { t: 0.22, dy: 7, angle: 18, colorKey: "red", color: "#FF3B5C", delaySec: 0.55 },
  { t: 0.38, dy: 6, angle: -20, colorKey: "blue", color: "#38BDF8", delaySec: 1.1 },
  { t: 0.55, dy: 8, angle: 16, colorKey: "green", color: "#34D399", delaySec: 1.65 },
  { t: 0.71, dy: 6, angle: -18, colorKey: "gold", color: "#FDE047", delaySec: 0.35 },
  { t: 0.86, dy: 5, angle: 22, colorKey: "red", color: "#FF3B5C", delaySec: 0.95 },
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
    tileHeight: 45,
    bottomOffsetClass: "-bottom-[29px]",
    tileCount: 9,
  },
  md: {
    tileWidth: 300,
    tileHeight: 56,
    bottomOffsetClass: "-bottom-[37px]",
    tileCount: 7,
  },
  lg: {
    tileWidth: 360,
    tileHeight: 68,
    bottomOffsetClass: "-bottom-[46px]",
    tileCount: 6,
  },
};

const PineGarlandSwag = React.memo(function PineGarlandSwag({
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
        d="M -6,9 Q 160,32 326,9"
        stroke="#072716"
        strokeWidth="12"
        strokeLinecap="round"
        opacity="0.92"
      />
      <path
        d="M -6,9 Q 160,32 326,9"
        stroke="#104224"
        strokeWidth="8"
        strokeLinecap="round"
      />

      {/* 2. Merged Pine Needles (4 optimized paths instead of 170 DOM nodes) */}
      <path d={NEEDLE_PATHS.darkPath} stroke="#0b3b20" strokeWidth="2.3" strokeLinecap="round" />
      <path d={NEEDLE_PATHS.midPath} stroke="#166534" strokeWidth="1.75" strokeLinecap="round" />
      <path d={NEEDLE_PATHS.brightPath} stroke="#22864a" strokeWidth="1.2" strokeLinecap="round" />
      <path
        d={NEEDLE_PATHS.frostPath}
        stroke="rgba(240, 249, 255, 0.72)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {/* 3. Dark Twisted Fairy-Light Wire */}
      <path
        d="M 0,8 C 50,20 90,14 160,24 C 230,32 270,14 320,8"
        stroke="#111827"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* 4. Miniature Pinecones */}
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
            <path
              d="M-3,-3 Q0,-1 3,-3 M-4,0 Q0,2.5 4,0 M-3.2,3 Q0,5 3.2,3"
              stroke="#a16236"
              strokeWidth="1.05"
              strokeLinecap="round"
            />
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
            <circle cx="-3.4" cy="0.3" r="0.8" fill="#fecaca" />
            <circle cx="2" cy="0.5" r="0.8" fill="#fecaca" />
            <circle cx="-0.7" cy="-3" r="0.9" fill="#ffffff" opacity="0.9" />
          </g>
        );
      })}

      {/* 6. Luminous GPU-Composited C9 Christmas Bulbs (Smooth Radial Glow + Twinkle) */}
      {BULB_SPECS.map((bulb, idx) => {
        const cx = bulb.t * SWAG_WIDTH;
        const cy = swagY(bulb.t) + bulb.dy;
        const delay = bulb.delaySec + (swagIndex % 3) * 0.35;
        return (
          <g
            key={idx}
            transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${bulb.angle})`}
          >
            {/* Dark green bulb socket */}
            <rect x="-2.1" y="-1" width="4.2" height="3.2" rx="0.8" fill="#18221d" />

            {/* Illuminated glowing bulb assembly (animates ONLY opacity on GPU) */}
            <g className="christmas-bulb-twinkle" style={{ animationDelay: `${delay}s` }}>
              {/* Smooth feathered radial light aura (zero hard circle edge, zero CSS blur cost) */}
              <circle cx="0" cy="6.8" r="19" fill={`url(#aw-bulb-glow-${bulb.colorKey})`} />

              {/* C9 glowing teardrop glass */}
              <path
                d="M -2.7,2 C -4.6,5.6 -3.6,10.6 0,12.5 C 3.6,10.6 4.6,5.6 2.7,2 Z"
                fill={bulb.color}
              />

              {/* Bright hot white filament core */}
              <ellipse cx="0" cy="6.6" rx="1.8" ry="3.4" fill="#ffffff" opacity="0.96" />

              {/* Crisp 4-point starlight flare */}
              <path
                d="M0,-0.5 L0.8,5.8 L6.8,6.6 L0.8,7.4 L0,13.8 L-0.8,7.4 L-6.8,6.6 L-0.8,5.8 Z"
                fill="#ffffff"
                opacity="0.72"
              />
            </g>
          </g>
        );
      })}
    </svg>
  );
});

export interface ChristmasHeaderLightsProps {
  size?: ChristmasLightsSize;
}

/**
 * Lush festive evergreen pine garland with pinecones, red holly berries,
 * frosted tips, and luminous GPU-composited C9 Christmas lights draped along StudioHeader.
 */
export const ChristmasHeaderLights = React.memo(function ChristmasHeaderLights({
  size = "md",
}: ChristmasHeaderLightsProps) {
  const preset = SIZE_PRESETS[size] ?? SIZE_PRESETS.md;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute left-0 right-0 ${preset.bottomOffsetClass} select-none z-40 overflow-x-clip overflow-y-visible`}
      style={{ height: `${preset.tileHeight}px` }}
    >
      {/* Shared SVG radial glow gradients (defined once for all garland tiles, zero blur repaint cost) */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <radialGradient id="aw-bulb-glow-gold" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="22%" stopColor="#FDE047" stopOpacity="0.92" />
            <stop offset="52%" stopColor="#F59E0B" stopOpacity="0.38" />
            <stop offset="80%" stopColor="#F59E0B" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="aw-bulb-glow-red" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="22%" stopColor="#FF3B5C" stopOpacity="0.92" />
            <stop offset="52%" stopColor="#E11D48" stopOpacity="0.38" />
            <stop offset="80%" stopColor="#E11D48" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#E11D48" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="aw-bulb-glow-blue" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="22%" stopColor="#38BDF8" stopOpacity="0.95" />
            <stop offset="52%" stopColor="#2563EB" stopOpacity="0.4" />
            <stop offset="80%" stopColor="#2563EB" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="aw-bulb-glow-green" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="22%" stopColor="#34D399" stopOpacity="0.92" />
            <stop offset="52%" stopColor="#059669" stopOpacity="0.38" />
            <stop offset="80%" stopColor="#059669" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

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
});
