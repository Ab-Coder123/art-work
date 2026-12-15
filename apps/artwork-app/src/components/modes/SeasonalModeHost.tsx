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

interface SeasonalModeHostProps {
  initialModes: SiteModesContent;
}

/**
 * Hydrates SSR Site Modes into Zustand and lazy-loads seasonal visual effects
 * ONLY when a mode is enabled — guaranteeing 0 KB extra JS when disabled.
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

  if (!activeModes.christmas.enabled) {
    return null;
  }

  return <ChristmasModeExperience config={activeModes.christmas} />;
}
