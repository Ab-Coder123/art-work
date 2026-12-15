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

const PERIMETER_BULBS = [
  // Top edge (left -> right)
  { pos: "top-[-4px] left-[8%]", color: "#FDE047", delay: 0 },
  { pos: "top-[-4px] left-[25%]", color: "#FF3B5C", delay: 0.4 },
  { pos: "top-[-4px] left-[42%]", color: "#38BDF8", delay: 0.8 },
  { pos: "top-[-4px] left-[58%]", color: "#34D399", delay: 1.2 },
  { pos: "top-[-4px] left-[75%]", color: "#FDE047", delay: 0.2 },
  { pos: "top-[-4px] left-[92%]", color: "#FF3B5C", delay: 0.6 },
  // Bottom edge
  { pos: "bottom-[-4px] left-[10%]", color: "#34D399", delay: 0.5 },
  { pos: "bottom-[-4px] left-[27%]", color: "#FDE047", delay: 0.9 },
  { pos: "bottom-[-4px] left-[44%]", color: "#FF3B5C", delay: 1.3 },
  { pos: "bottom-[-4px] left-[60%]", color: "#38BDF8", delay: 0.3 },
  { pos: "bottom-[-4px] left-[77%]", color: "#34D399", delay: 0.7 },
  { pos: "bottom-[-4px] left-[91%]", color: "#FDE047", delay: 1.1 },
  // Left & right sides
  { pos: "left-[-4px] top-[32%]", color: "#38BDF8", delay: 0.25 },
  { pos: "left-[-4px] top-[68%]", color: "#FF3B5C", delay: 0.95 },
  { pos: "right-[-4px] top-[32%]", color: "#34D399", delay: 0.65 },
  { pos: "right-[-4px] top-[68%]", color: "#38BDF8", delay: 1.35 },
];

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
    <div className="relative w-11 h-14 sm:w-12 sm:h-15 shrink-0 flex items-center justify-center">
      {/* Steady warm emerald & gold neon aura behind the tree */}
      <div
        className="absolute inset-0 rounded-full blur-md opacity-85 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(253,224,71,0.75) 0%, rgba(16,185,129,0.65) 55%, transparent 100%)",
        }}
      />
      <svg viewBox="0 0 64 78" className="relative w-full h-full overflow-visible" aria-hidden="true">
        {/* Always-lit Glowing Golden Star Topper */}
        <polygon
          points="32,2 34.8,9.5 42.5,9.5 36.2,14.2 38.6,21.5 32,17 25.4,21.5 27.8,14.2 21.5,9.5 29.2,9.5"
          fill="#FEF08A"
          style={{
            filter:
              "drop-shadow(0 0 4px #ffffff) drop-shadow(0 0 10px #FDE047) drop-shadow(0 0 16px #F59E0B)",
          }}
        />
        {/* Trunk */}
        <rect x="27" y="64" width="10" height="10" rx="2" fill="#713f12" />
        {/* Layered Evergreen Pine Tiers */}
        <polygon points="32,14 14,38 50,38" fill="#16a34a" stroke="#064e3b" strokeWidth="1.5" />
        <polygon points="32,27 10,52 54,52" fill="#15803d" stroke="#064e3b" strokeWidth="1.5" />
        <polygon points="32,40 6,66 58,66" fill="#166534" stroke="#052e16" strokeWidth="1.5" />
        {/* Soft snow accent strokes on boughs */}
        <path
          d="M21,36 Q32,40 43,36 M16,50 Q32,55 48,50 M12,64 Q32,69 52,64"
          fill="none"
          stroke="rgba(240,249,255,0.55)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Always-on Neon Christmas Lights on the tree */}
        {[
          { cx: 32, cy: 29, fill: "#FF3B5C" },
          { cx: 24, cy: 36, fill: "#FDE047" },
          { cx: 40, cy: 36, fill: "#38BDF8" },
          { cx: 21, cy: 48, fill: "#34D399" },
          { cx: 33, cy: 46, fill: "#FDE047" },
          { cx: 44, cy: 49, fill: "#FF3B5C" },
          { cx: 17, cy: 61, fill: "#FDE047" },
          { cx: 29, cy: 59, fill: "#38BDF8" },
          { cx: 41, cy: 60, fill: "#FF3B5C" },
          { cx: 49, cy: 62, fill: "#FDE047" },
        ].map((orn, idx) => (
          <circle
            key={idx}
            cx={orn.cx}
            cy={orn.cy}
            r="2.9"
            fill={orn.fill}
            style={{
              filter: `drop-shadow(0 0 3px #ffffff) drop-shadow(0 0 7px ${orn.fill}) drop-shadow(0 0 12px ${orn.fill})`,
            }}
          />
        ))}
      </svg>
    </div>
  );
}

function GlowingRamadanEmblem() {
  return (
    <div className="relative w-11 h-14 sm:w-12 sm:h-15 shrink-0 flex items-center justify-center">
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
    <div className="relative w-12 h-14 shrink-0 flex flex-col items-center justify-center">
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
      className={`relative rounded-2xl border-2 px-3.5 sm:px-4 py-2.5 sm:py-3 flex items-center gap-3 sm:gap-3.5 select-none transition-all ${containerTheme}`}
    >
      {/* Always-on steady neon multicolored bulbs lining the rectangle perimeter in Christmas Mode */}
      {mode === "christmas" &&
        PERIMETER_BULBS.map((bulb, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className={`pointer-events-none absolute ${bulb.pos} w-3 h-3 rounded-full z-20`}
            style={{
              background: `radial-gradient(circle, #ffffff 0%, ${bulb.color} 52%, ${bulb.color} 100%)`,
              boxShadow: `0 0 5px 1.5px #ffffff, 0 0 12px 4px ${bulb.color}, 0 0 22px 6px ${bulb.color}`,
            }}
          />
        ))}

      {/* Always-on steady golden neon corner lights for Ramadan & New Year */}
      {mode !== "christmas" && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 -left-1.5 w-2.5 h-2.5 rounded-full bg-amber-200"
            style={{
              boxShadow: "0 0 4px 1px #ffffff, 0 0 10px 3px rgba(251,191,36,1)",
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1.5 -right-1.5 w-2.5 h-2.5 rounded-full bg-amber-200"
            style={{
              boxShadow: "0 0 4px 1px #ffffff, 0 0 10px 3px rgba(251,191,36,1)",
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
          className={`text-[9px] sm:text-[10px] font-mono font-black uppercase tracking-widest mb-1.5 ${titleColor}`}
        >
          {title}
        </span>

        {celebration ? (
          <div className="font-headline font-black text-sm sm:text-base text-white tracking-wide">
            {celebration}
          </div>
        ) : (
          <div dir="ltr" className="flex items-center gap-1.5">
            {units.map((u, idx) => (
              <div
                key={idx}
                className={`min-w-[40px] sm:min-w-[44px] px-1.5 py-1 rounded-lg border text-center ${slotTheme}`}
              >
                <div className="font-mono font-black text-sm sm:text-base leading-none tabular-nums">
                  {u.value}
                </div>
                <div className="text-[8px] font-mono font-bold text-white/65 mt-0.5 uppercase">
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
