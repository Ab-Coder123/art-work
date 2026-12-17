import { NextRequest, NextResponse } from "next/server";
import {
  createBrowserClient,
  extractClientIpFromHeaders,
  recordVisitorEvent,
} from "@art-work/database";

const ipRateBucket = new Map<string, { count: number; resetAt: number }>();

function checkCollectRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipRateBucket.get(ip);
  if (!entry || now > entry.resetAt) {
    ipRateBucket.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 120) return false;
  entry.count += 1;
  return true;
}

/**
 * POST /api/analytics/collect
 * Lightweight beacon endpoint recording page views, IP attribution, UTM/ad click IDs,
 * and high-intent conversion actions (WhatsApp, Phone, Email, Brief Submit, Gallery).
 */
export async function POST(request: NextRequest) {
  const ip = extractClientIpFromHeaders(request.headers);
  if (!checkCollectRateLimit(ip)) {
    return NextResponse.json({ ok: false, error: "Rate limit exceeded" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  try {
    const supabase = createBrowserClient();
    const result = await recordVisitorEvent(supabase, body, {
      ip,
      userAgent: request.headers.get("user-agent"),
      country:
        request.headers.get("x-vercel-ip-country") ||
        request.headers.get("cf-ipcountry") ||
        null,
      city: request.headers.get("x-vercel-ip-city") || null,
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: "Analytics collect error" }, { status: 500 });
  }
}
