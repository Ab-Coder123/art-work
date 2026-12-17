import { NextRequest, NextResponse } from "next/server";
import {
  verifyAdminSessionFromCookies,
  updateMediaCampaign,
  deleteMediaCampaign,
} from "@art-work/database";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = await updateMediaCampaign(sessionCheck.supabase, id, body);
  if (!result.ok || !result.data) {
    return NextResponse.json(
      { error: result.error || "Failed to update campaign" },
      { status: result.status }
    );
  }

  return NextResponse.json({ campaign: result.data }, { status: 200 });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  const result = await deleteMediaCampaign(sessionCheck.supabase, id);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error || "Failed to delete campaign" },
      { status: result.status }
    );
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
