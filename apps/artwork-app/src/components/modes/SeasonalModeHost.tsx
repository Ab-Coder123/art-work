"use client";

import React, { useEffect } from "react";
import dynamic from "next/dynamic";
import type { SiteModesContent } from "@art-work/types";
import { useModesStore } from "@/store/useModesStore";

const ChristmasModeExperience = dynamic(
  () =>
    import("./ChristmasModeExperience").then((m) => m.ChristmasModeExperience),
  { ssr: false }
);

const RamadanModeExperience = dynamic(
  () => import("./RamadanModeExperience").then((m) => m.RamadanModeExperience),
  { ssr: false }
);

const NewYearModeExperience = dynamic(
  () => import("./NewYearModeExperience").then((m) => m.NewYearModeExperience),
  { ssr: false }
);

interface SeasonalModeHostProps {
  initialModes: SiteModesContent;
}

/**
 * Hydrates SSR Site Modes into Zustand and lazy-loads ONLY the active seasonal experience
 * (Christmas, Ramadan, or New Year) — guaranteeing 0 KB extra JS when disabled.
 */
export function SeasonalModeHost({ initialModes }: SeasonalModeHostProps) {
  const modes = useModesStore((s) => s.modes);
  const hasHydrated = useModesStore((s) => s.hasHydrated);
  const hydrateModes = useModesStore((s) => s.hydrateModes);

  useEffect(() => {
    hydrateModes(initialModes);
  }, [initialModes, hydrateModes]);

  const activeModes = hasHydrated ? modes : initialModes;

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-site-mode", activeModes.activeMode);
    }
  }, [activeModes.activeMode]);

  if (activeModes.activeMode === "christmas" && activeModes.christmas.enabled) {
    return <ChristmasModeExperience config={activeModes.christmas} />;
  }

  if (activeModes.activeMode === "ramadan" && activeModes.ramadan?.enabled) {
    return <RamadanModeExperience config={activeModes.ramadan} />;
  }

  if (activeModes.activeMode === "new_year" && activeModes.newYear?.enabled) {
    return <NewYearModeExperience config={activeModes.newYear} />;
  }

  return null;
}
