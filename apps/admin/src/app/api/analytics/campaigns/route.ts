import { NextRequest, NextResponse } from "next/server";
import {
  verifyAdminSessionFromCookies,
  createMediaCampaign,
} from "@art-work/database";

/**
 * POST /api/analytics/campaigns
 * Creates a new Media Buying campaign for spend/CPL/attribution tracking.
 */
export async function POST(request: NextRequest) {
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

  const result = await createMediaCampaign(sessionCheck.supabase, body);
  if (!result.ok || !result.data) {
    return NextResponse.json(
      { error: result.error || "Failed to create campaign" },
      { status: result.status }
    );
  }

  return NextResponse.json({ campaign: result.data }, { status: 201 });
}
