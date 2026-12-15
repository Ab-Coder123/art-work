import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  verifyAdminSessionFromCookies,
  createAdminClient,
  parseFacebookVideoInput,
  buildFacebookEmbedUrl,
} from "@art-work/database";
import {
  isFtpMediaStorageEnabled,
  uploadBufferToFtpMedia,
} from "@/lib/ftpMediaStorage";

const TRACKING_PARAMS = [
  "mibextid",
  "rdid",
  "share_url",
  "fbclid",
  "ref",
  "fs",
  "s",
  "sfnsn",
  "wtsid",
];

const MAX_THUMBNAIL_BYTES = 10 * 1024 * 1024; // 10MB safety cap

function isAllowedFacebookImageHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return (
    host === "fbcdn.net" ||
    host.endsWith(".fbcdn.net") ||
    host === "facebook.com" ||
    host.endsWith(".facebook.com") ||
    host === "fbsbx.com" ||
    host.endsWith(".fbsbx.com")
  );
}

function resolveImageMimeAndExt(contentTypeHeader: string | null): {
  mimeType: string;
  ext: string;
} | null {
  const raw = (contentTypeHeader || "").split(";")[0].trim().toLowerCase();
  if (raw === "image/jpeg" || raw === "image/jpg" || raw === "image/pjpeg") {
    return { mimeType: "image/jpeg", ext: "jpg" };
  }
  if (raw === "image/png" || raw === "image/x-png") {
    return { mimeType: "image/png", ext: "png" };
  }
  if (raw === "image/webp") {
    return { mimeType: "image/webp", ext: "webp" };
  }
  return null;
}

function buildFacebookThumbnailKey(canonicalUrl: string): string {
  const idMatch =
    canonicalUrl.match(/\/reel\/(\d+)/i) ||
    canonicalUrl.match(/\/videos\/(?:[^/]+\/)?(\d+)/i) ||
    canonicalUrl.match(/[?&]v=(\d+)/i);
  if (idMatch && idMatch[1]) {
    return `fb-${idMatch[1]}`;
  }
  const digest = createHash("sha256").update(canonicalUrl).digest("hex").slice(0, 16);
  return `fb-${digest}`;
}

/**
 * Facebook og:image URLs on *.fbcdn.net are short-lived signed links (?oe=<hex_expiry>)
 * that return 403 Forbidden after a few days. Mirroring the resolved thumbnail into
 * Supabase Storage ("artwork-media/facebook-thumbnails/") makes it permanent.
 */
async function persistFacebookThumbnailToStorage(
  rawThumbnailUrl: string,
  canonicalUrl: string
): Promise<string | null> {
  let parsed: URL;
  try {
    parsed = new URL(rawThumbnailUrl);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" || !isAllowedFacebookImageHost(parsed.hostname)) {
    return null;
  }

  try {
    const imgRes = await fetch(parsed.toString(), {
      method: "GET",
      redirect: "follow",
      headers: {
        "User-Agent": "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
        Accept: "image/avif,image/webp,image/png,image/jpeg,*/*",
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!imgRes.ok) return null;

    const resolvedFormat = resolveImageMimeAndExt(imgRes.headers.get("content-type"));
    if (!resolvedFormat) return null;

    const arrayBuffer = await imgRes.arrayBuffer();
    if (arrayBuffer.byteLength === 0 || arrayBuffer.byteLength > MAX_THUMBNAIL_BYTES) {
      return null;
    }

    const buffer = Buffer.from(arrayBuffer);
    const key = buildFacebookThumbnailKey(canonicalUrl);
    const storagePath = `facebook-thumbnails/${key}.${resolvedFormat.ext}`;

    // Prefer Namecheap / External FTPS Media Storage when configured
    if (isFtpMediaStorageEnabled()) {
      const ftpRes = await uploadBufferToFtpMedia(storagePath, buffer);
      if (ftpRes.ok) {
        return ftpRes.publicUrl;
      }
    }

    const supabase = createAdminClient();
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("artwork-media")
      .upload(storagePath, buffer, {
        contentType: resolvedFormat.mimeType,
        cacheControl: "31536000",
        upsert: true,
      });

    if (uploadError || !uploadData) {
      return null;
    }

    const { data: publicUrlData } = supabase.storage
      .from("artwork-media")
      .getPublicUrl(uploadData.path);

    return publicUrlData?.publicUrl || null;
  } catch {
    return null;
  }
}

function decodeHtmlEntities(str: string): string {
  if (!str) return "";
  return str
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      try {
        return String.fromCodePoint(parseInt(hex, 16));
      } catch {
        return "";
      }
    })
    .replace(/&#([0-9]+);/g, (_, dec) => {
      try {
        return String.fromCodePoint(parseInt(dec, 10));
      } catch {
        return "";
      }
    })
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function cleanFacebookHeadline(rawTitle?: string | null): string | null {
  if (!rawTitle) return null;
  const decoded = decodeHtmlEntities(rawTitle);
  if (!decoded) return null;

  // Facebook often prefixes og:title with view/interaction metrics (e.g. "٦٣ ألف مشاهدة · ١٫٥ ألف تفاعل | Title | Page")
  const parts = decoded.split(/\s*\|\s*/);
  if (parts.length >= 2) {
    const candidate = parts.length > 2 ? parts[1] : parts[0];
    const firstLine = candidate.split("\n")[0].trim();
    if (firstLine && !/مشاهدة|تفاعل|views|reactions/i.test(firstLine)) {
      return firstLine.slice(0, 150);
    }
  }

  const firstLine = decoded.split("\n")[0].trim();
  return firstLine.slice(0, 150);
}

/**
 * POST /api/media/facebook/resolve (admin only; CSRF enforced by middleware)
 * Body: { input: string } or { url: string }
 * Returns validated canonicalUrl, embedUrl, isReel flag, thumbnailUrl, headline, and paragraph.
 */
export async function POST(request: NextRequest) {
  const sessionCheck = await verifyAdminSessionFromCookies({
    getAll: () => request.cookies.getAll().map((c) => ({ name: c.name, value: c.value })),
  });
  if (!sessionCheck.ok) {
    return NextResponse.json({ error: sessionCheck.error }, { status: sessionCheck.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const payload = body as { input?: unknown; url?: unknown; isShort?: unknown } | null;
  const rawInput = (payload?.input || payload?.url) as string | undefined;
  const explicitIsShort =
    payload?.isShort !== undefined && payload.isShort !== null
      ? Boolean(payload.isShort)
      : undefined;

  const result = parseFacebookVideoInput(rawInput, explicitIsShort);
  if (!result.ok) {
    return NextResponse.json(
      { error: "Invalid Facebook video URL", reason: result.reason },
      { status: 422 }
    );
  }

  let finalCanonical = result.canonicalUrl;
  let isReel = explicitIsShort !== undefined ? explicitIsShort : result.isReel;
  let thumbnailUrl: string | null = null;
  let headline: string | null = null;
  let paragraph: string | null = null;

  try {
    const res = await fetch(result.canonicalUrl, {
      method: "GET",
      redirect: "follow",
      headers: {
        "User-Agent": "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      signal: AbortSignal.timeout(5000),
    });

    if (res.ok) {
      const html = await res.text();

      const ogUrlMatch =
        html.match(/property=["']og:url["'][^>]*content=["']([^"']+)["']/i) ||
        html.match(/content=["']([^"']+)["'][^>]*property=["']og:url["']/i);
      const ogUrl = ogUrlMatch ? ogUrlMatch[1] : null;

      const ogImageMatch =
        html.match(/property=["']og:image(?::secure_url)?["'][^>]*content=["']([^"']+)["']/i) ||
        html.match(/content=["']([^"']+)["'][^>]*property=["']og:image(?::secure_url)?["']/i) ||
        html.match(/name=["']twitter:image["'][^>]*content=["']([^"']+)["']/i) ||
        html.match(/content=["']([^"']+)["'][^>]*name=["']twitter:image["']/i) ||
        html.match(/<link[^>]*rel=["']image_src["'][^>]*href=["']([^"']+)["']/i);
      if (ogImageMatch && ogImageMatch[1]) {
        thumbnailUrl = decodeHtmlEntities(ogImageMatch[1]).replace(/&amp;/g, "&");
      }

      const ogTitleMatch =
        html.match(/property=["']og:title["'][^>]*content=["']([^"']+)["']/i) ||
        html.match(/content=["']([^"']+)["'][^>]*property=["']og:title["']/i);
      if (ogTitleMatch && ogTitleMatch[1]) {
        headline = cleanFacebookHeadline(ogTitleMatch[1]);
      }

      const ogDescMatch =
        html.match(/property=["']og:description["'][^>]*content=["']([^"']+)["']/i) ||
        html.match(/content=["']([^"']+)["'][^>]*property=["']og:description["']/i);
      if (ogDescMatch && ogDescMatch[1]) {
        paragraph = decodeHtmlEntities(ogDescMatch[1]).slice(0, 1000);
      }

      // Determine best resolved canonical candidate
      const targetCandidate = ogUrl || (res.url && !res.url.toLowerCase().includes("/login") ? res.url : null);
      if (targetCandidate) {
        const parsedCandidate = parseFacebookVideoInput(targetCandidate);
        if (parsedCandidate.ok) {
          const cleanedUrl = new URL(parsedCandidate.canonicalUrl);
          if (cleanedUrl.pathname.toLowerCase().includes("/watch")) {
            const vParam = cleanedUrl.searchParams.get("v");
            cleanedUrl.search = vParam ? `?v=${encodeURIComponent(vParam)}` : "";
          } else {
            for (const param of TRACKING_PARAMS) {
              cleanedUrl.searchParams.delete(param);
            }
          }
          finalCanonical = cleanedUrl.toString();
          isReel = explicitIsShort !== undefined ? explicitIsShort : (parsedCandidate.isReel || isReel);
        }
      }
    }
  } catch {
    // Graceful fallback to initial parsed canonical
  }

  let thumbnailPersisted = false;
  if (thumbnailUrl) {
    const persistedUrl = await persistFacebookThumbnailToStorage(thumbnailUrl, finalCanonical);
    if (persistedUrl) {
      thumbnailUrl = persistedUrl;
      thumbnailPersisted = true;
    }
  }

  return NextResponse.json({
    ok: true,
    canonicalUrl: finalCanonical,
    embedUrl: buildFacebookEmbedUrl(finalCanonical),
    isReel,
    thumbnailUrl,
    thumbnailPersisted,
    headline,
    paragraph,
  });
}
