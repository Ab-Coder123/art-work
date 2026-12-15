"use client";

import React from "react";
import type { NewYearModeConfig } from "@art-work/types";
import { NewYearConfettiCanvas } from "./NewYearConfettiCanvas";
import { ChristmasGreetingBar } from "./ChristmasGreetingBar";

interface NewYearModeExperienceProps {
  config: NewYearModeConfig;
}

export function NewYearModeExperience({ config }: NewYearModeExperienceProps) {
  if (!config.enabled) return null;

  return (
    <>
      {config.goldConfetti && <NewYearConfettiCanvas />}
      {config.greetingBanner && (
        <ChristmasGreetingBar
          modeKey="new_year"
          greetingEn={config.greetingEn}
          greetingAr={config.greetingAr}
        />
      )}
    </>
  );
}
