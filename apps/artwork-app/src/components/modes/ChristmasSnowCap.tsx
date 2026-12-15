"use client";

import React from "react";

/**
 * Soft frosted snowdrift & gentle icicles resting along the header edge
 * to give an unmistakable cozy winter/Christmas silhouette without layout shift.
 */
export function ChristmasSnowCap() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 right-0 -bottom-2.5 h-3.5 overflow-hidden select-none z-30"
    >
      <svg
        viewBox="0 0 1440 28"
        preserveAspectRatio="none"
        className="w-full h-full drop-shadow-[0_2px_4px_rgba(148,185,220,0.45)]"
      >
        <path
          d="M0,0 L1440,0 L1440,8 C1390,22 1350,5 1295,14 C1240,23 1210,7 1150,15 C1095,22 1045,4 985,16 C930,27 890,6 830,13 C770,20 725,5 660,18 C600,29 560,7 500,14 C440,21 395,4 335,16 C280,27 235,8 175,15 C115,22 65,6 0,14 Z"
          className="fill-sky-100/95 dark:fill-slate-100/90"
        />
        <path
          d="M0,0 L1440,0 L1440,5 C1360,12 1280,3 1200,9 C1120,15 1040,4 960,10 C880,16 800,3 720,10 C640,17 560,4 480,10 C400,16 320,5 240,10 C160,15 80,4 0,9 Z"
          className="fill-white/95 dark:fill-white"
        />
      </svg>
    </div>
  );
}
