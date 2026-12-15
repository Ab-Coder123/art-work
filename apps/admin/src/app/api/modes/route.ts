import { NextRequest, NextResponse } from "next/server";
import {
  verifyAdminSessionFromCookies,
  createBrowserClient,
  createSupabaseModesRepository,
  fetchSiteModes,
  updateSiteModes,
} from "@art-work/database";
import { DEFAULT_SITE_MODES } from "@art-work/types";

/**
 * GET /api/modes
 * Retrieves the active seasonal/experience Site Modes configuration.
 */
export async function GET(request: NextRequest) {
  const sessionCheck = await verifyAdminSessionFromCookies({
    getAll: () =>
      request.cookies.getAll().map((c) => ({ name: c.name, value: c.value })),
  });

  const supabase = sessionCheck.ok ? sessionCheck.supabase : createBrowserClient();

  try {
    const repo = createSupabaseModesRepository(supabase);
    const result = await fetchSiteModes(repo);
    if (!result.ok || !result.data) {
      return NextResponse.json(DEFAULT_SITE_MODES, { status: 200 });
    }
    return NextResponse.json(result.data, { status: 200 });
  } catch {
    return NextResponse.json(DEFAULT_SITE_MODES, { status: 200 });
  }
}

/**
 * PUT /api/modes
 * Updates Site Modes (e.g., Christmas Mode toggle and visual sub-options),
 * persists to Supabase `site_content` (`section_key = 'modes'`), and triggers
 * immediate on-demand cache revalidation on the public website.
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

  try {
    const repo = createSupabaseModesRepository(sessionCheck.supabase);
    const actorEmail = sessionCheck.adminUser?.email || "admin@art-work.agency";
    const result = await updateSiteModes(body, repo, actorEmail);

    if (!result.ok || !result.data) {
      return NextResponse.json(
        { error: result.error || "Failed to save site modes" },
        { status: result.status }
      );
    }

    const publicAppUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.PUBLIC_APP_URL ||
      "https://www.artwork-adv.com";
    const revalidateSecret = process.env.REVALIDATION_SECRET;

    if (revalidateSecret) {
      const headers = {
        "x-revalidate-secret": revalidateSecret,
        "Content-Type": "application/json",
      };
      await Promise.allSettled([
        fetch(`${publicAppUrl}/api/revalidate`, {
          method: "POST",
          headers,
          body: JSON.stringify({ tag: "site-modes", path: "/" }),
        }),
        fetch(`${publicAppUrl}/api/revalidate`, {
          method: "POST",
          headers,
          body: JSON.stringify({ tag: "site-content", path: "/gallery" }),
        }),
        fetch(`${publicAppUrl}/api/revalidate`, {
          method: "POST",
          headers,
          body: JSON.stringify({ path: "/why-us" }),
        }),
      ]);
    }

    return NextResponse.json(
      {
        ok: true,
        ...result.data,
      },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unexpected server error" },
      { status: 500 }
    );
  }
}
