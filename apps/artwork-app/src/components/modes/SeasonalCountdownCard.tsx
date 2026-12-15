"use client";

import React, { useEffect, useState } from "react";
import type { SeasonalModeKey } from "@art-work/types";

/** Verified upcoming Ramadan astronomical start dates (local midnight) */
const RAMADAN_START_DATES: Array<[number, number, number]> = [
  [2026, 2, 18],
  [2027, 2, 8],
  [2028, 1, 28],
  [2029, 1, 16],
  [2030, 1, 5],
  [2030, 12, 26],
  [2031, 12, 15],
  [2032, 12, 4],
];

interface CardBulbSpec {
  x: number;
  y: number;
  angle: number;
  colorKey: "gold" | "red" | "blue" | "green";
  color: string;
}

const GARLAND_BULBS: CardBulbSpec[] = [
  { x: 18, y: 8, angle: -22, colorKey: "gold", color: "#FDE047" },
  { x: 64, y: 7, angle: 16, colorKey: "red", color: "#FF3B5C" },
  { x: 112, y: 8, angle: -18, colorKey: "blue", color: "#38BDF8" },
  { x: 160, y: 7, angle: 18, colorKey: "green", color: "#34D399" },
  { x: 208, y: 8, angle: -16, colorKey: "gold", color: "#FDE047" },
  { x: 252, y: 7, angle: 22, colorKey: "red", color: "#FF3B5C" },
];

function buildMiniGarlandPaths() {
  const dark: string[] = [];
  const mid: string[] = [];
  const bright: string[] = [];
  const frost: string[] = [];

  for (let i = 0; i < 28; i++) {
    const t = (i + 0.5) / 28;
    const cx = t * 270;
    const cy = 6 + Math.sin(t * Math.PI * 2) * 1.5;
    const s = i % 2 === 0 ? 1 : -1;
    const rad = ((((i * 37) % 20) - 10) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    const seg = (x1: number, y1: number, x2: number, y2: number) => {
      const rx1 = (cx + x1 * cos - y1 * sin).toFixed(1);
      const ry1 = (cy + x1 * sin + y1 * cos).toFixed(1);
      const rx2 = (cx + x2 * cos - y2 * sin).toFixed(1);
      const ry2 = (cy + x2 * sin + y2 * cos).toFixed(1);
      return `M${rx1},${ry1}L${rx2},${ry2}`;
    };

    dark.push(seg(0, 0, -6, -5 * s), seg(0, 0, 0, -7 * s), seg(0, 0, 6, -5 * s), seg(0, 0, -5, 6 * s), seg(0, 0, 5, 6 * s));
    mid.push(seg(0, 0, -4.5, -6 * s), seg(0, 0, 4.5, -5.5 * s), seg(0, 0, -4, 6.5 * s), seg(0, 0, 4, 6.5 * s));
    bright.push(seg(0, 0, -2.5, -5 * s), seg(0, 0, 3.5, -4 * s), seg(0, 0, -2, 5 * s));
    if (i % 4 === 0) {
      frost.push(seg(-2.5, -5 * s, -3.5, -6.5 * s), seg(2, 5 * s, 3, 6.5 * s));
    }
  }

  return {
    darkPath: dark.join(""),
    midPath: mid.join(""),
    brightPath: bright.join(""),
    frostPath: frost.join(""),
  };
}

const MINI_GARLAND_PATHS = buildMiniGarlandPaths();

function MiniCardPineGarland() {
  return (
    <svg
      viewBox="0 0 270 24"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -top-2.5 left-1.5 right-1.5 w-[calc(100%-12px)] h-5 overflow-visible z-20"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="aw-card-glow-gold" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="25%" stopColor="#FDE047" stopOpacity="0.92" />
          <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="aw-card-glow-red" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="25%" stopColor="#FF3B5C" stopOpacity="0.92" />
          <stop offset="60%" stopColor="#E11D48" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#E11D48" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="aw-card-glow-blue" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="25%" stopColor="#38BDF8" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#2563EB" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="aw-card-glow-green" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="25%" stopColor="#34D399" stopOpacity="0.92" />
          <stop offset="60%" stopColor="#059669" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#059669" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Evergreen core rope */}
      <path d="M 0,6 Q 135,10 270,6" stroke="#072716" strokeWidth="7" strokeLinecap="round" />
      <path d="M 0,6 Q 135,10 270,6" stroke="#104224" strokeWidth="4.5" strokeLinecap="round" />

      {/* Layered Pine Needles (matching nav garland) */}
      <path d={MINI_GARLAND_PATHS.darkPath} stroke="#0b3b20" strokeWidth="1.7" strokeLinecap="round" />
      <path d={MINI_GARLAND_PATHS.midPath} stroke="#166534" strokeWidth="1.3" strokeLinecap="round" />
      <path d={MINI_GARLAND_PATHS.brightPath} stroke="#22864a" strokeWidth="0.9" strokeLinecap="round" />
      <path d={MINI_GARLAND_PATHS.frostPath} stroke="rgba(240,249,255,0.72)" strokeWidth="0.95" strokeLinecap="round" />

      {/* Holly berries */}
      {[42, 136, 228].map((hx, idx) => (
        <g key={idx} transform={`translate(${hx}, 6)`}>
          <circle cx="-2" cy="1" r="1.9" fill="#b91c1c" />
          <circle cx="2" cy="1" r="1.8" fill="#dc2626" />
          <circle cx="0" cy="-1.4" r="2" fill="#ef4444" />
          <circle cx="-0.5" cy="-2" r="0.65" fill="#ffffff" opacity="0.9" />
        </g>
      ))}

      {/* C9 Teardrop Glowing Bulbs (matching nav garland) */}
      {GARLAND_BULBS.map((bulb, idx) => (
        <g key={idx} transform={`translate(${bulb.x}, ${bulb.y}) rotate(${bulb.angle})`}>
          <rect x="-1.5" y="-1" width="3" height="2.4" rx="0.6" fill="#18221d" />
          <circle cx="0" cy="4.8" r="13" fill={`url(#aw-card-glow-${bulb.colorKey})`} />
          <path d="M -2,1.5 C -3.3,4.2 -2.6,8 0,9.4 C 2.6,8 3.3,4.2 2,1.5 Z" fill={bulb.color} />
          <ellipse cx="0" cy="4.9" rx="1.25" ry="2.4" fill="#ffffff" opacity="0.96" />
          <path
            d="M0,-0.4 L0.6,4.2 L5,4.8 L0.6,5.4 L0,10.2 L-0.6,5.4 L-5,4.8 L-0.6,4.2 Z"
            fill="#ffffff"
            opacity="0.72"
          />
        </g>
      ))}
    </svg>
  );
}

interface CountdownSnapshot {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  celebrationLabelEn?: string;
  celebrationLabelAr?: string;
}

function computeCountdown(mode: Exclude<SeasonalModeKey, "none">, now: Date): CountdownSnapshot {
  const year = now.getFullYear();

  if (mode === "ramadan") {
    for (const [y, m, d] of RAMADAN_START_DATES) {
      const start = new Date(y, m - 1, d, 0, 0, 0);
      const end = new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);
      if (now >= start && now < end) {
        const currentDay = Math.floor((now.getTime() - start.getTime()) / (24 * 60 * 60 * 1000)) + 1;
        return {
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          celebrationLabelEn: `RAMADAN KAREEM • DAY ${currentDay}`,
          celebrationLabelAr: `رمضان كريم • اليوم ${currentDay}`,
        };
      }
      if (now < start) {
        return diffToParts(start.getTime() - now.getTime());
      }
    }
    const fallbackTarget = new Date(year + 1, 0, 1, 0, 0, 0);
    return diffToParts(fallbackTarget.getTime() - now.getTime());
  }

  // Christmas & New Year modes: live countdown to New Year (Jan 1)
  const isNewYearsDay = now.getMonth() === 0 && now.getDate() === 1;
  if (isNewYearsDay) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      celebrationLabelEn: `HAPPY NEW YEAR ${year}!`,
      celebrationLabelAr: `عام ${year} سعيد!`,
    };
  }
  const nextNewYear = new Date(year + 1, 0, 1, 0, 0, 0);
  return diffToParts(nextNewYear.getTime() - now.getTime());
}

function diffToParts(diffMs: number): CountdownSnapshot {
  const safe = Math.max(0, diffMs);
  const totalSec = Math.floor(safe / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function GlowingChristmasTree() {
  return (
    <div className="relative w-9 h-11 sm:w-10 sm:h-12 shrink-0 flex items-center justify-center">
      {/* Steady warm emerald & gold neon aura behind the tree */}
      <div
        className="absolute inset-0 rounded-full blur-md opacity-80 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(253,224,71,0.7) 0%, rgba(16,185,129,0.6) 55%, transparent 100%)",
        }}
      />
      <svg viewBox="0 0 64 78" className="relative w-full h-full overflow-visible" aria-hidden="true">
        {/* Glowing Golden Star Topper */}
        <polygon
          points="32,2 34.8,9.5 42.5,9.5 36.2,14.2 38.6,21.5 32,17 25.4,21.5 27.8,14.2 21.5,9.5 29.2,9.5"
          fill="#FEF08A"
          style={{
            filter: "drop-shadow(0 0 4px #ffffff) drop-shadow(0 0 9px #FDE047)",
          }}
        />
        {/* Trunk */}
        <rect x="27" y="64" width="10" height="10" rx="2" fill="#5c3310" />
        {/* Layered Evergreen Pine Tiers (matching nav pine palette) */}
        <polygon points="32,14 14,38 50,38" fill="#166534" stroke="#072716" strokeWidth="1.6" />
        <polygon points="32,27 10,52 54,52" fill="#14532d" stroke="#072716" strokeWidth="1.6" />
        <polygon points="32,40 6,66 58,66" fill="#0b3b20" stroke="#052e16" strokeWidth="1.6" />
        {/* Bright fir needle highlights & frost tips */}
        <path
          d="M23,32 L32,19 L41,32 M18,46 L32,31 L46,46 M14,60 L32,44 L50,60"
          fill="none"
          stroke="#22864a"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M20,37 Q32,40 44,37 M15,51 Q32,54 49,51 M11,65 Q32,68 53,65"
          fill="none"
          stroke="rgba(240,249,255,0.6)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Mini C9 Teardrop Glowing Bulbs on the tree (matching nav bulbs) */}
        {[
          { x: 32, y: 27, a: -14, color: "#FF3B5C", glowKey: "red" },
          { x: 24, y: 36, a: 16, color: "#FDE047", glowKey: "gold" },
          { x: 40, y: 36, a: -18, color: "#38BDF8", glowKey: "blue" },
          { x: 20, y: 49, a: 14, color: "#34D399", glowKey: "green" },
          { x: 33, y: 47, a: -12, color: "#FDE047", glowKey: "gold" },
          { x: 45, y: 50, a: 18, color: "#FF3B5C", glowKey: "red" },
          { x: 16, y: 61, a: -16, color: "#FDE047", glowKey: "gold" },
          { x: 29, y: 59, a: 12, color: "#38BDF8", glowKey: "blue" },
          { x: 42, y: 60, a: -14, color: "#FF3B5C", glowKey: "red" },
        ].map((b, idx) => (
          <g key={idx} transform={`translate(${b.x}, ${b.y}) rotate(${b.a})`}>
            <circle cx="0" cy="3" r="6.5" fill={`url(#aw-card-glow-${b.glowKey})`} />
            <path d="M -1.6,0 C -2.6,2.2 -2,4.8 0,5.8 C 2,4.8 2.6,2.2 1.6,0 Z" fill={b.color} />
            <ellipse cx="0" cy="2.6" rx="0.9" ry="1.6" fill="#ffffff" opacity="0.95" />
          </g>
        ))}
      </svg>
    </div>
  );
}

function GlowingRamadanEmblem() {
  return (
    <div className="relative w-9 h-11 sm:w-10 sm:h-12 shrink-0 flex items-center justify-center">
      <div
        className="absolute inset-0 rounded-full blur-md opacity-85 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(251,191,36,0.8) 0%, rgba(217,119,6,0.45) 60%, transparent 100%)",
        }}
      />
      <svg viewBox="0 0 60 72" className="relative w-full h-full overflow-visible" aria-hidden="true">
        {/* Always-lit Golden Crescent behind */}
        <path
          d="M44 10 A16 16 0 1 0 54 32 A12.5 12.5 0 1 1 44 10 Z"
          fill="#FDE047"
          style={{ filter: "drop-shadow(0 0 4px #ffffff) drop-shadow(0 0 10px rgba(251,191,36,1))" }}
        />
        {/* Hanging ornate brass Fanous */}
        <line x1="25" y1="2" x2="25" y2="14" stroke="#F59E0B" strokeWidth="1.6" />
        <path d="M18 22 Q25 11 32 22 Z" fill="#D97706" stroke="#FDE68A" strokeWidth="1.2" />
        <path
          d="M15 24 L35 24 L32 54 L18 54 Z"
          fill="#FEF9C3"
          stroke="#F59E0B"
          strokeWidth="1.8"
          style={{ filter: "drop-shadow(0 0 6px #ffffff) drop-shadow(0 0 12px rgba(251,191,36,1))" }}
        />
        <line x1="25" y1="24" x2="25" y2="54" stroke="#D97706" strokeWidth="1.2" />
        <path d="M16 54 L34 54 L37 61 L13 61 Z" fill="#B45309" stroke="#FDE68A" strokeWidth="1.1" />
        {/* Always-lit star */}
        <polygon
          points="48,46 49.5,50 53.5,51.5 49.5,53 48,57 46.5,53 42.5,51.5 46.5,50"
          fill="#FEF08A"
          style={{ filter: "drop-shadow(0 0 5px #ffffff) drop-shadow(0 0 9px #FDE047)" }}
        />
      </svg>
    </div>
  );
}

function GlowingNewYearEmblem({ yearLabel }: { yearLabel: string }) {
  return (
    <div className="relative w-10 h-11 shrink-0 flex flex-col items-center justify-center">
      <div
        className="absolute inset-0 rounded-full blur-md opacity-80 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(250,204,21,0.85) 0%, rgba(234,179,8,0.35) 60%, transparent 100%)",
        }}
      />
      <svg viewBox="0 0 60 44" className="relative w-11 h-9 overflow-visible" aria-hidden="true">
        <polygon
          points="30,2 34,15 48,15 37,23 41,37 30,28 19,37 23,23 12,15 26,15"
          fill="#FEF08A"
          style={{
            filter:
              "drop-shadow(0 0 5px #ffffff) drop-shadow(0 0 10px #FACC15) drop-shadow(0 0 16px #F59E0B)",
          }}
        />
        <circle cx="10" cy="10" r="2.2" fill="#FEF08A" style={{ filter: "drop-shadow(0 0 6px #FDE047)" }} />
        <circle cx="52" cy="12" r="2" fill="#FDE047" style={{ filter: "drop-shadow(0 0 6px #FDE047)" }} />
        <circle cx="50" cy="34" r="1.8" fill="#ffffff" style={{ filter: "drop-shadow(0 0 6px #ffffff)" }} />
      </svg>
      <span className="relative -mt-1 px-1.5 py-0.5 rounded bg-yellow-400 text-black font-mono font-black text-[10px] leading-none shadow-[0_0_10px_rgba(250,204,21,0.85)]">
        {yearLabel}
      </span>
    </div>
  );
}

export interface SeasonalCountdownCardProps {
  mode: Exclude<SeasonalModeKey, "none">;
  locale: "en" | "ar";
  yearLabel?: string;
}

export function SeasonalCountdownCard({
  mode,
  locale,
  yearLabel = "2027",
}: SeasonalCountdownCardProps) {
  const [snapshot, setSnapshot] = useState<CountdownSnapshot | null>(null);

  useEffect(() => {
    const update = () => setSnapshot(computeCountdown(mode, new Date()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [mode]);

  const isAr = locale === "ar";

  const title =
    mode === "ramadan"
      ? isAr
        ? "العد التنازلي لرمضان"
        : "COUNTDOWN TO RAMADAN"
      : isAr
        ? "العد التنازلي للسنة الجديدة"
        : "COUNTDOWN TO NEW YEAR";

  const units = [
    { value: snapshot ? String(snapshot.days) : "--", label: isAr ? "يوم" : "DAYS" },
    { value: snapshot ? pad2(snapshot.hours) : "--", label: isAr ? "ساعة" : "HRS" },
    { value: snapshot ? pad2(snapshot.minutes) : "--", label: isAr ? "دقيقة" : "MIN" },
    { value: snapshot ? pad2(snapshot.seconds) : "--", label: isAr ? "ثانية" : "SEC" },
  ];

  const containerTheme =
    mode === "christmas"
      ? "border-emerald-400 bg-gradient-to-br from-[#0a2417] via-[#0e1b22] to-[#26101a] shadow-[0_0_12px_rgba(52,211,153,0.75),0_0_26px_rgba(253,224,71,0.45),inset_0_0_16px_rgba(52,211,153,0.22)]"
      : mode === "ramadan"
        ? "border-amber-400 bg-gradient-to-br from-[#161028] via-[#1f162c] to-[#1a1316] shadow-[0_0_14px_rgba(251,191,36,0.75),0_0_30px_rgba(245,158,11,0.42),inset_0_0_16px_rgba(251,191,36,0.2)]"
        : "border-yellow-400 bg-gradient-to-br from-[#11111a] via-[#1c1812] to-[#11111c] shadow-[0_0_14px_rgba(250,204,21,0.75),0_0_30px_rgba(234,179,8,0.45),inset_0_0_16px_rgba(250,204,21,0.2)]";

  const titleColor =
    mode === "christmas"
      ? "text-amber-200 drop-shadow-[0_0_8px_rgba(253,224,71,0.85)]"
      : mode === "ramadan"
        ? "text-amber-200 drop-shadow-[0_0_8px_rgba(251,191,36,0.85)]"
        : "text-yellow-200 drop-shadow-[0_0_8px_rgba(250,204,21,0.85)]";

  const slotTheme =
    mode === "christmas"
      ? "bg-black/55 border-emerald-400/60 text-white shadow-[0_0_8px_rgba(52,211,153,0.3)]"
      : mode === "ramadan"
        ? "bg-black/55 border-amber-400/60 text-amber-100 shadow-[0_0_8px_rgba(251,191,36,0.3)]"
        : "bg-black/55 border-yellow-400/60 text-yellow-100 shadow-[0_0_8px_rgba(250,204,21,0.3)]";

  const celebration = snapshot
    ? isAr
      ? snapshot.celebrationLabelAr
      : snapshot.celebrationLabelEn
    : undefined;

  return (
    <div
      className={`relative rounded-xl border-2 px-2.5 sm:px-3 pt-3 pb-2 flex items-center gap-2 sm:gap-2.5 select-none transition-all ${containerTheme}`}
    >
      {/* Pine garland + C9 teardrop bulbs along top edge (matching nav header) */}
      {mode === "christmas" && <MiniCardPineGarland />}

      {/* Always-on steady golden neon corner lights for Ramadan & New Year */}
      {mode !== "christmas" && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 -left-1 w-2 h-2 rounded-full bg-amber-200"
            style={{
              boxShadow: "0 0 4px 1px #ffffff, 0 0 9px 2px rgba(251,191,36,1)",
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 -right-1 w-2 h-2 rounded-full bg-amber-200"
            style={{
              boxShadow: "0 0 4px 1px #ffffff, 0 0 9px 2px rgba(251,191,36,1)",
            }}
          />
        </>
      )}

      {/* Mode Emblem (Illuminated Christmas Tree / Ramadan Fanous / New Year Star) */}
      {mode === "christmas" && <GlowingChristmasTree />}
      {mode === "ramadan" && <GlowingRamadanEmblem />}
      {mode === "new_year" && <GlowingNewYearEmblem yearLabel={yearLabel} />}

      {/* Countdown Content */}
      <div className="flex flex-col min-w-0">
        <span
          className={`text-[8px] sm:text-[9px] font-mono font-black uppercase tracking-wider mb-1 ${titleColor}`}
        >
          {title}
        </span>

        {celebration ? (
          <div className="font-headline font-black text-xs sm:text-sm text-white tracking-wide">
            {celebration}
          </div>
        ) : (
          <div dir="ltr" className="flex items-center gap-1">
            {units.map((u, idx) => (
              <div
                key={idx}
                className={`min-w-[32px] sm:min-w-[36px] px-1 py-0.5 rounded-md border text-center ${slotTheme}`}
              >
                <div className="font-mono font-black text-xs sm:text-sm leading-none tabular-nums">
                  {u.value}
                </div>
                <div className="text-[7px] font-mono font-bold text-white/65 mt-0.5 uppercase">
                  {u.label}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
