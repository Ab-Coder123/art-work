import { NextRequest, NextResponse } from "next/server";
import {
  verifyAdminSessionFromCookies,
  saveTrackingPixels,
} from "@art-work/database";

/**
 * PUT /api/analytics/pixels
 * Persists Media Buying Tracking Pixels (Meta, GA4, GTM, TikTok, LinkedIn)
 * and revalidates the public website immediately.
 */
export async function PUT(request: NextRequest) {
  const sessionCheck = await verifyAdminSessionFromCookies(
    {
      getAll: () =>
        request.cookies.getAll().map((c) => ({ name: c.name, value: c.value })),
    },
    { requireWriteAccess: true }
  );

  if (!sessionCheck.ok) {
    return NextResponse.json(
      { error: sessionCheck.error },
      { status: sessionCheck.status }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const actorEmail = sessionCheck.adminUser?.email || "admin@art-work.agency";
  const result = await saveTrackingPixels(sessionCheck.supabase, body, actorEmail);
  if (!result.ok || !result.data) {
    return NextResponse.json(
      { error: result.error || "Failed to save tracking pixels" },
      { status: result.status }
    );
  }

  const publicAppUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.PUBLIC_APP_URL ||
    "https://www.artwork-adv.com";
  const revalidateSecret = process.env.REVALIDATION_SECRET;

  if (revalidateSecret) {
    await Promise.allSettled([
      fetch(`${publicAppUrl.replace(/\/$/, "")}/api/revalidate`, {
        method: "POST",
        headers: {
          "x-revalidate-secret": revalidateSecret,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ tag: "tracking-pixels", path: "/" }),
      }),
    ]);
  }

  return NextResponse.json({ pixels: result.data }, { status: 200 });
}
