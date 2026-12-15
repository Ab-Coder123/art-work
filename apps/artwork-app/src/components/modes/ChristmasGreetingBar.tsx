"use client";

import React, { useEffect, useState } from "react";
import { X, Sparkles, Moon, PartyPopper } from "lucide-react";
import type { SeasonalModeKey } from "@art-work/types";
import { useShowcaseStore } from "@/store/useShowcaseStore";
import { useModesStore } from "@/store/useModesStore";

interface ChristmasGreetingBarProps {
  greetingEn: string;
  greetingAr: string;
  modeKey?: Exclude<SeasonalModeKey, "none">;
}

/**
 * Sleek, zero-CLS dismissible bilingual seasonal greeting pill anchored cleanly at bottom-center.
 * Supports Christmas, Ramadan, and New Year accent badges.
 */
export function ChristmasGreetingBar({
  greetingEn,
  greetingAr,
  modeKey = "christmas",
}: ChristmasGreetingBarProps) {
  const locale = useShowcaseStore((s) => s.locale);
  const isGreetingDismissed = useModesStore((s) => s.isGreetingDismissed);
  const dismissGreeting = useModesStore((s) => s.dismissGreeting);
  const [sessionDismissed, setSessionDismissed] = useState(true);

  const storageKey = `artwork_${modeKey}_greeting_dismissed`;

  useEffect(() => {
    try {
      const seen = window.sessionStorage.getItem(storageKey);
      setSessionDismissed(seen === "true");
    } catch {
      setSessionDismissed(false);
    }
  }, [storageKey]);

  if (isGreetingDismissed || sessionDismissed) return null;

  const text = locale === "ar" ? greetingAr : greetingEn;

  const badgeBg =
    modeKey === "ramadan"
      ? "bg-amber-500 text-black"
      : modeKey === "new_year"
      ? "bg-yellow-400 text-black"
      : "bg-rose-600 text-white";

  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-2rem)] sm:max-w-xl"
    >
      <div className="flex items-center gap-2.5 px-3.5 sm:px-4 py-2 rounded-full border-2 border-black dark:border-amber-400/60 bg-white/95 dark:bg-[#14141d]/95 backdrop-blur-md comic-shadow-sm text-black dark:text-amber-50">
        <span
          className={`inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 ${badgeBg}`}
          aria-hidden="true"
        >
          {modeKey === "ramadan" ? (
            <Moon className="w-3.5 h-3.5" />
          ) : modeKey === "new_year" ? (
            <PartyPopper className="w-3.5 h-3.5" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" />
          )}
        </span>
        <span className="font-headline font-bold text-[11px] sm:text-xs leading-snug truncate">
          {text}
        </span>
        <button
          type="button"
          onClick={() => {
            try {
              window.sessionStorage.setItem(storageKey, "true");
            } catch {
              // Ignore
            }
            setSessionDismissed(true);
            dismissGreeting();
          }}
          aria-label={locale === "ar" ? "إغلاق رسالة التهنئة" : "Dismiss greeting"}
          className="w-6 h-6 rounded-full hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
