import { unstable_cache } from "next/cache";
import { createBrowserClient, fetchTrackingPixels } from "@art-work/database";
import {
  DEFAULT_TRACKING_PIXELS_CONFIG,
  type TrackingPixelsConfig,
} from "@art-work/types";

async function fetchInitialTrackingPixelsRaw(): Promise<TrackingPixelsConfig> {
  try {
    const supabase = createBrowserClient();
    return await fetchTrackingPixels(supabase);
  } catch {
    return DEFAULT_TRACKING_PIXELS_CONFIG;
  }
}

export const getInitialTrackingPixels = unstable_cache(
  fetchInitialTrackingPixelsRaw,
  ["tracking-pixels-v1"],
  {
    revalidate: 60,
    tags: ["tracking-pixels", "site-content"],
  }
);
