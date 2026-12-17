import { NextRequest, NextResponse } from "next/server";
import {
  createBrowserClient,
  extractClientIpFromHeaders,
  recordServerError,
} from "@art-work/database";

const errorRateBucket = new Map<string, { count: number; resetAt: number }>();

function checkErrorRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = errorRateBucket.get(ip);
  if (!entry || now > entry.resetAt) {
    errorRateBucket.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 30) return false;
  entry.count += 1;
  return true;
}

/**
 * POST /api/analytics/error
 * Captures client/runtime or API errors for centralized Admin error monitoring.
 */
export async function POST(request: NextRequest) {
  const ip = extractClientIpFromHeaders(request.headers);
  if (!checkErrorRateLimit(ip)) {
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
    const result = await recordServerError(supabase, body, {
      ip,
      userAgent: request.headers.get("user-agent"),
    });
    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: "Error log failed" }, { status: 500 });
  }
}
