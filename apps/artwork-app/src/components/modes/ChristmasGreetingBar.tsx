"use client";

import React, { useEffect, useState } from "react";
import { X, Sparkles } from "lucide-react";
import { useShowcaseStore } from "@/store/useShowcaseStore";
import { useModesStore } from "@/store/useModesStore";

interface ChristmasGreetingBarProps {
  greetingEn: string;
  greetingAr: string;
}

/**
 * Sleek, zero-CLS dismissible bilingual holiday greeting pill anchored cleanly at bottom-center.
 */
export function ChristmasGreetingBar({
  greetingEn,
  greetingAr,
}: ChristmasGreetingBarProps) {
  const locale = useShowcaseStore((s) => s.locale);
  const isGreetingDismissed = useModesStore((s) => s.isGreetingDismissed);
  const dismissGreeting = useModesStore((s) => s.dismissGreeting);
  const [sessionDismissed, setSessionDismissed] = useState(true);

  useEffect(() => {
    try {
      const seen = window.sessionStorage.getItem("artwork_christmas_greeting_dismissed");
      setSessionDismissed(seen === "true");
    } catch {
      setSessionDismissed(false);
    }
  }, []);

  if (isGreetingDismissed || sessionDismissed) return null;

  const text = locale === "ar" ? greetingAr : greetingEn;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-2rem)] sm:max-w-xl"
    >
      <div className="flex items-center gap-2.5 px-3.5 sm:px-4 py-2 rounded-full border-2 border-black dark:border-amber-400/60 bg-white/95 dark:bg-[#14141d]/95 backdrop-blur-md comic-shadow-sm text-black dark:text-amber-50">
        <span
          className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rose-600 text-white shrink-0"
          aria-hidden="true"
        >
          <Sparkles className="w-3.5 h-3.5" />
        </span>
        <span className="font-headline font-bold text-[11px] sm:text-xs leading-snug truncate">
          {text}
        </span>
        <button
          type="button"
          onClick={() => {
            setSessionDismissed(true);
            dismissGreeting();
          }}
          aria-label={locale === "ar" ? "إغلاق رسالة التهنئة" : "Dismiss holiday greeting"}
          className="w-6 h-6 rounded-full hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
