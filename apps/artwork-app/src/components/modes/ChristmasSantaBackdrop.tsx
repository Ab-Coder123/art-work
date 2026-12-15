"use client";

import React from "react";

/**
 * Atmospheric background layer for Christmas Mode:
 * - Soft golden winter moon + gliding Santa & reindeer sleigh silhouette across upper sky
 * - Subtle festive pine & ornament corner watermarks in safe margins
 * Pure SVG/CSS (Zero-DOM GC, pointer-events-none, adapts to Light & Dark themes).
 */
export function ChristmasSantaBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden select-none z-[15]"
    >
      {/* Subtle Top Frost Vignette */}
      <div className="absolute top-0 left-0 right-0 h-44 bg-gradient-to-b from-sky-200/20 via-transparent to-transparent dark:from-sky-400/10 dark:via-transparent dark:to-transparent" />

      {/* Warm Winter Moon Glow (Upper Right Safe Margin) */}
      <div className="hidden sm:block absolute top-28 right-8 w-24 h-24 rounded-full bg-amber-300/20 dark:bg-amber-300/15 blur-xl" />
      <svg
        viewBox="0 0 120 120"
        className="hidden sm:block absolute top-28 right-10 w-16 h-16 opacity-35 dark:opacity-25"
      >
        <circle cx="60" cy="60" r="36" fill="#dcb858" />
        <circle cx="72" cy="52" r="30" className="fill-white dark:fill-[#0C0C10]" opacity="0.22" />
      </svg>

      {/* Gliding Santa Sleigh & Reindeer Silhouette across Upper Sky */}
      <div className="christmas-santa-flight absolute top-[110px] sm:top-[128px] left-0 w-[230px] sm:w-[290px] opacity-25 dark:opacity-35">
        <svg viewBox="0 0 360 95" className="w-full h-auto">
          {/* Subtle Golden Stardust Trail Behind Sleigh */}
          <path
            d="M8,64 Q40,58 72,62"
            fill="none"
            stroke="#dcb858"
            strokeWidth="2"
            strokeDasharray="4 6"
            strokeLinecap="round"
            opacity="0.7"
          />
          <circle cx="24" cy="54" r="2.2" fill="#dcb858" />
          <circle cx="48" cy="70" r="1.8" fill="#dcb858" />

          {/* Sleigh Runners & Body */}
          <g className="fill-rose-800 dark:fill-amber-300">
            <path d="M74,72 C88,78 134,78 150,70 C154,67 158,61 155,58 C151,58 148,64 143,66 C128,72 92,72 80,67 Z" />
            <path d="M84,42 L112,42 C116,52 128,54 142,48 L148,62 L88,65 Z" />
            {/* Gift sack */}
            <ellipse cx="96" cy="40" rx="11" ry="9" />
            {/* Santa figure & hat */}
            <circle cx="117" cy="36" r="7.5" />
            <path d="M111,31 C114,22 124,22 128,28 L111,31 Z" />
            <circle cx="129" cy="28" r="2.6" fill="#dcb858" />
          </g>

          {/* Reins */}
          <path
            d="M126,43 Q175,54 224,46 M126,45 Q205,59 292,43"
            fill="none"
            stroke="#dcb858"
            strokeWidth="1.4"
            opacity="0.8"
          />

          {/* Reindeer 1 (Back) */}
          <g transform="translate(198, 30)" className="fill-zinc-700 dark:fill-amber-200">
            <ellipse cx="26" cy="24" rx="15" ry="7.5" />
            <path d="M36,20 L43,9 L49,11 L43,23 Z" />
            <ellipse cx="47" cy="10" rx="5.5" ry="3.5" />
            {/* Antlers */}
            <path d="M45,7 L43,0 M46,4 L49,1 M43,4 L40,2" stroke="currentColor" strokeWidth="1.5" fill="none" className="text-zinc-700 dark:text-amber-200" />
            {/* Galloping legs */}
            <path d="M15,28 L6,40 M20,29 L16,42 M33,28 L42,40 M37,26 L48,35" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="text-zinc-700 dark:text-amber-200" />
          </g>

          {/* Reindeer 2 (Lead Rudolph with Glowing Red Nose) */}
          <g transform="translate(268, 22)" className="fill-zinc-700 dark:fill-amber-200">
            <ellipse cx="26" cy="24" rx="16" ry="7.8" />
            <path d="M37,20 L45,8 L51,10 L44,23 Z" />
            <ellipse cx="49" cy="9.5" rx="5.8" ry="3.6" />
            {/* Rudolph glowing nose */}
            <circle cx="55.5" cy="9.5" r="2.6" fill="#E11D48" />
            {/* Antlers */}
            <path d="M47,6 L45,-1 M48,3 L52,0 M45,3 L41,1" stroke="currentColor" strokeWidth="1.5" fill="none" className="text-zinc-700 dark:text-amber-200" />
            {/* Galloping legs */}
            <path d="M15,28 L5,41 M21,29 L16,43 M34,28 L44,41 M38,26 L50,35" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="text-zinc-700 dark:text-amber-200" />
          </g>
        </svg>
      </div>

      {/* Subtle Bottom-Left & Bottom-Right Pine Tree Silhouettes (Desktop Safe Margins) */}
      <svg
        viewBox="0 0 120 150"
        className="hidden xl:block absolute bottom-0 left-3 w-24 h-32 opacity-[0.09] dark:opacity-[0.14] fill-emerald-800 dark:fill-emerald-400"
      >
        <polygon points="60,8 28,58 92,58" />
        <polygon points="60,36 20,96 100,96" />
        <polygon points="60,68 12,134 108,134" />
        <rect x="52" y="134" width="16" height="16" />
        <circle cx="60" cy="8" r="5" fill="#dcb858" />
      </svg>

      <svg
        viewBox="0 0 120 150"
        className="hidden xl:block absolute bottom-0 right-3 w-20 h-28 opacity-[0.08] dark:opacity-[0.12] fill-emerald-800 dark:fill-emerald-400"
      >
        <polygon points="60,12 30,62 90,62" />
        <polygon points="60,42 22,102 98,102" />
        <polygon points="60,74 14,136 106,136" />
        <rect x="52" y="136" width="16" height="14" />
        <circle cx="60" cy="12" r="5" fill="#dcb858" />
      </svg>
    </div>
  );
}
