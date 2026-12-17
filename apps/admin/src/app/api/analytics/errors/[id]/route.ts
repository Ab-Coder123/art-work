import { NextRequest, NextResponse } from "next/server";
import {
  verifyAdminSessionFromCookies,
  resolveServerErrorLog,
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
  const numericId = Number(id);
  if (!Number.isFinite(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid error log id" }, { status: 400 });
  }

  let body: { resolved?: boolean } = {};
  try {
    body = (await request.json()) as { resolved?: boolean };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const actorEmail = sessionCheck.adminUser?.email || "admin@art-work.agency";
  const result = await resolveServerErrorLog(
    sessionCheck.supabase,
    numericId,
    Boolean(body.resolved),
    actorEmail
  );

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error || "Failed to update error log" },
      { status: result.status }
    );
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
