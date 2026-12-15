"use client";

import React from "react";
import type { RamadanModeConfig } from "@art-work/types";
import { RamadanSparksCanvas } from "./RamadanSparksCanvas";
import { ChristmasGreetingBar } from "./ChristmasGreetingBar";

interface RamadanModeExperienceProps {
  config: RamadanModeConfig;
}

export function RamadanModeExperience({ config }: RamadanModeExperienceProps) {
  if (!config.enabled) return null;

  return (
    <>
      {config.goldenSparks && <RamadanSparksCanvas />}
      {config.greetingBanner && (
        <ChristmasGreetingBar
          modeKey="ramadan"
          greetingEn={config.greetingEn}
          greetingAr={config.greetingAr}
        />
      )}
    </>
  );
}
