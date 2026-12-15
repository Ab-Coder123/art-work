import { NextResponse } from "next/server";
import {
  createBrowserClient,
  createSupabaseModesRepository,
  fetchSiteModes,
} from "@art-work/database";
import { DEFAULT_SITE_MODES } from "@art-work/types";

/**
 * GET /api/modes (Public Website Modes API)
 * Returns the active seasonal/experience mode configuration with edge caching.
 */
export async function GET() {
  try {
    const supabase = createBrowserClient();
    const repo = createSupabaseModesRepository(supabase);
    const result = await fetchSiteModes(repo);

    const payload = result.ok && result.data ? result.data : DEFAULT_SITE_MODES;
    return NextResponse.json(payload, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch {
    return NextResponse.json(DEFAULT_SITE_MODES, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
      },
    });
  }
}
