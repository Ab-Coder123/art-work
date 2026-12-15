import { unstable_cache } from "next/cache";
import {
  createBrowserClient,
  createSupabaseModesRepository,
  fetchSiteModes,
} from "@art-work/database";
import { DEFAULT_SITE_MODES, type SiteModesContent } from "@art-work/types";

async function fetchInitialSiteModesRaw(): Promise<SiteModesContent> {
  try {
    const supabase = createBrowserClient();
    const repo = createSupabaseModesRepository(supabase);
    const res = await fetchSiteModes(repo);
    if (res.ok && res.data) {
      return res.data;
    }
  } catch {
    // Graceful offline fallback
  }
  return DEFAULT_SITE_MODES;
}

export const getInitialSiteModes = unstable_cache(
  fetchInitialSiteModesRaw,
  ["site-modes-v1"],
  {
    revalidate: 60,
    tags: ["site-modes", "site-content"],
  }
);
