import { NextRequest, NextResponse } from "next/server";
import {
  verifyAdminSessionFromCookies,
  fetchAnalyticsDashboard,
} from "@art-work/database";
import type { AnalyticsRangeKey } from "@art-work/types";

const VALID_RANGES = new Set<AnalyticsRangeKey>(["24h", "7d", "30d", "90d"]);

async function probeEndpoint(url: string): Promise<{
  ok: boolean;
  status: number;
  latencyMs: number;
}> {
  const start = Date.now();
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(url, {
      method: "HEAD",
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timeout);
    return {
      ok: res.status >= 200 && res.status < 400,
      status: res.status,
      latencyMs: Date.now() - start,
    };
  } catch {
    return { ok: false, status: 0, latencyMs: Date.now() - start };
  }
}

/**
 * GET /api/analytics?range=7d&health=1
 * Returns aggregated IP visitor analytics, Media Buying attribution & campaigns,
 * server error logs, tracking pixels config, and live infrastructure probes.
 */
export async function GET(request: NextRequest) {
  const sessionCheck = await verifyAdminSessionFromCookies({
    getAll: () =>
      request.cookies.getAll().map((c) => ({ name: c.name, value: c.value })),
  });

  if (!sessionCheck.ok) {
    return NextResponse.json(
      { error: sessionCheck.error },
      { status: sessionCheck.status }
    );
  }

  const rawRange = (request.nextUrl.searchParams.get("range") || "7d") as AnalyticsRangeKey;
  const range: AnalyticsRangeKey = VALID_RANGES.has(rawRange) ? rawRange : "7d";
  const includeHealth = request.nextUrl.searchParams.get("health") !== "0";

  try {
    const dbStart = Date.now();
    const summary = await fetchAnalyticsDashboard(sessionCheck.supabase, range);
    const dbLatencyMs = Date.now() - dbStart;

    let infrastructure = null;
    if (includeHealth) {
      const publicUrl =
        process.env.NEXT_PUBLIC_SITE_URL ||
        process.env.PUBLIC_APP_URL ||
        "https://www.artwork-adv.com";
      const mediaUrl = process.env.MEDIA_PUBLIC_BASE_URL || "https://media.artwork-adv.com";

      const [siteProbe, mediaProbe] = await Promise.all([
        probeEndpoint(`${publicUrl.replace(/\/$/, "")}/api/health`),
        probeEndpoint(mediaUrl),
      ]);

      infrastructure = {
        database: { ok: true, latencyMs: dbLatencyMs },
        publicSite: { url: publicUrl, ...siteProbe },
        mediaHost: { url: mediaUrl, ...mediaProbe },
        checkedAt: new Date().toISOString(),
      };
    }

    return NextResponse.json({ ...summary, infrastructure }, { status: 200 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load analytics";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
