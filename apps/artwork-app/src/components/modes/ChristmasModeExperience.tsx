"use client";

import React from "react";
import type { ChristmasModeConfig } from "@art-work/types";
import { ChristmasSnowCanvas } from "./ChristmasSnowCanvas";
import { ChristmasGreetingBar } from "./ChristmasGreetingBar";

interface ChristmasModeExperienceProps {
  config: ChristmasModeConfig;
}

export function ChristmasModeExperience({ config }: ChristmasModeExperienceProps) {
  if (!config.enabled) return null;

  return (
    <>
      {config.snowfall && <ChristmasSnowCanvas intensity={config.snowIntensity} />}
      {config.greetingBanner && (
        <ChristmasGreetingBar
          greetingEn={config.greetingEn}
          greetingAr={config.greetingAr}
        />
      )}
    </>
  );
}
