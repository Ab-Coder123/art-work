import crypto from "node:crypto";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  DEFAULT_TRACKING_PIXELS_CONFIG,
  type AnalyticsDashboardSummary,
  type AnalyticsRangeKey,
  type ChannelBreakdownRow,
  type ClickIdType,
  type DailyAnalyticsPoint,
  type IpVisitorSummary,
  type MediaCampaignRecord,
  type MediaCampaignWithAttribution,
  type ServerErrorLogRecord,
  type TrackingPixelsConfig,
  type TrafficChannel,
  type VisitorDeviceType,
} from "@art-work/types";

export const TRACKING_PIXELS_SECTION_KEY = "tracking_pixels" as const;

export const VisitorEventInputSchema = z.object({
  eventType: z
    .enum([
      "page_view",
      "whatsapp_click",
      "phone_click",
      "email_click",
      "brief_submit",
      "project_inspect",
      "gallery_category_click",
      "cta_click",
    ])
    .default("page_view"),
  sessionId: z.string().trim().min(4).max(120),
  path: z.string().trim().min(1).max(500),
  category: z.string().trim().max(80).optional().nullable(),
  projectSlug: z.string().trim().max(160).optional().nullable(),
  referrer: z.string().trim().max(1000).optional().nullable(),
  utmSource: z.string().trim().max(120).optional().nullable(),
  utmMedium: z.string().trim().max(120).optional().nullable(),
  utmCampaign: z.string().trim().max(180).optional().nullable(),
  utmContent: z.string().trim().max(180).optional().nullable(),
  utmTerm: z.string().trim().max(180).optional().nullable(),
  fbclid: z.string().trim().max(240).optional().nullable(),
  gclid: z.string().trim().max(240).optional().nullable(),
  ttclid: z.string().trim().max(240).optional().nullable(),
  liFatId: z.string().trim().max(240).optional().nullable(),
  sclid: z.string().trim().max(240).optional().nullable(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const MediaCampaignInputSchema = z.object({
  name: z.string().trim().min(2).max(140),
  platform: z.enum(["meta", "google", "tiktok", "linkedin", "snapchat", "other"]).default("meta"),
  utmCampaign: z.string().trim().min(1).max(160),
  landingPath: z.string().trim().min(1).max(300).default("/"),
  status: z.enum(["active", "paused", "completed"]).default("active"),
  currency: z.string().trim().min(2).max(8).default("EGP"),
  budget: z.coerce.number().min(0).max(1_000_000_000).default(0),
  spent: z.coerce.number().min(0).max(1_000_000_000).default(0),
  impressions: z.coerce.number().int().min(0).max(10_000_000_000).default(0),
  clicks: z.coerce.number().int().min(0).max(1_000_000_000).default(0),
  targetLeads: z.coerce.number().int().min(0).max(10_000_000).default(0),
  notes: z.string().trim().max(1000).default(""),
  startDate: z.string().trim().max(20).optional().nullable(),
  endDate: z.string().trim().max(20).optional().nullable(),
});

export const ServerErrorInputSchema = z.object({
  source: z.enum(["web", "admin", "api", "client"]).default("web"),
  severity: z.enum(["warning", "error", "critical"]).default("error"),
  route: z.string().trim().min(1).max(500),
  method: z.string().trim().min(1).max(16).default("GET"),
  statusCode: z.coerce.number().int().min(100).max(599).default(500),
  errorMessage: z.string().trim().min(1).max(2000),
  stackPreview: z.string().trim().max(4000).optional().nullable(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const TrackingPixelsSchema = z.object({
  metaPixelId: z.string().trim().max(64).default(""),
  ga4MeasurementId: z.string().trim().max(64).default(""),
  gtmContainerId: z.string().trim().max(64).default(""),
  tiktokPixelId: z.string().trim().max(64).default(""),
  linkedinPartnerId: z.string().trim().max(64).default(""),
  enabled: z.boolean().default(true),
});

const CHANNEL_LABELS: Record<TrafficChannel, string> = {
  meta_ads: "Meta Ads (FB / IG)",
  google_ads: "Google Ads",
  tiktok_ads: "TikTok Ads",
  linkedin_ads: "LinkedIn Ads",
  snapchat_ads: "Snapchat Ads",
  social_organic: "Organic Social",
  organic_search: "Organic Search",
  referral: "Referral",
  direct: "Direct",
};

const PAID_CHANNELS = new Set<TrafficChannel>([
  "meta_ads",
  "google_ads",
  "tiktok_ads",
  "linkedin_ads",
  "snapchat_ads",
]);

const CONVERSION_EVENTS = new Set(["whatsapp_click", "phone_click", "email_click", "brief_submit"]);

/** Extracts client IP cleanly from standard proxy / Vercel / Cloudflare headers. */
export function extractClientIpFromHeaders(headers: {
  get(name: string): string | null;
}): string {
  const cf = headers.get("cf-connecting-ip");
  if (cf && cf.trim()) return cf.trim().slice(0, 64);

  const xff = headers.get("x-forwarded-for");
  if (xff && xff.trim()) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }

  const realIp = headers.get("x-real-ip");
  if (realIp && realIp.trim()) return realIp.trim().slice(0, 64);

  return "127.0.0.1";
}

export function hashVisitorIp(ip: string): string {
  const salt = process.env.ANALYTICS_IP_SALT || "artwork-analytics-v1";
  return crypto.createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

export function parseUserAgentInfo(uaRaw?: string | null): {
  deviceType: VisitorDeviceType;
  browser: string;
  os: string;
  isBot: boolean;
} {
  const ua = (uaRaw || "").trim();
  const lower = ua.toLowerCase();

  const isBot =
    !ua ||
    /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|facebot|linkedinbot|^whatsapp\/|headless|lighthouse|pingdom|uptimerobot|curl|python-requests|wget/i.test(
      lower
    );

  let deviceType: VisitorDeviceType = "desktop";
  if (isBot) {
    deviceType = "bot";
  } else if (/ipad|tablet|playbook|silk/i.test(lower)) {
    deviceType = "tablet";
  } else if (/mobi|android|iphone|ipod|blackberry|iemobile|opera mini/i.test(lower)) {
    deviceType = "mobile";
  }

  let browser = "Other";
  if (isBot) browser = "Bot";
  else if (/edg\//i.test(lower)) browser = "Edge";
  else if (/opr\/|opera/i.test(lower)) browser = "Opera";
  else if (/chrome|crios/i.test(lower)) browser = "Chrome";
  else if (/safari/i.test(lower) && !/chrome/i.test(lower)) browser = "Safari";
  else if (/firefox|fxios/i.test(lower)) browser = "Firefox";

  let os = "Other";
  if (/windows/i.test(lower)) os = "Windows";
  else if (/iphone|ipad|ipod|ios/i.test(lower)) os = "iOS";
  else if (/android/i.test(lower)) os = "Android";
  else if (/mac os|macintosh/i.test(lower)) os = "macOS";
  else if (/linux/i.test(lower)) os = "Linux";

  return { deviceType, browser, os, isBot };
}

export function extractReferrerHost(referrer?: string | null): string | null {
  if (!referrer) return null;
  try {
    const host = new URL(referrer).hostname.replace(/^www\./i, "").toLowerCase();
    return host || null;
  } catch {
    return null;
  }
}

export function classifyTrafficChannel(params: {
  utmSource?: string | null;
  utmMedium?: string | null;
  clickIdType?: ClickIdType | null;
  referrerHost?: string | null;
}): TrafficChannel {
  const src = (params.utmSource || "").trim().toLowerCase();
  const med = (params.utmMedium || "").trim().toLowerCase();
  const ref = (params.referrerHost || "").trim().toLowerCase();
  const isPaidMedium = /cpc|ppc|paid|ads|cpm|cpv|paidsocial|paid_social|retargeting|display/.test(
    med
  );

  // 1. Explicit ad click IDs always identify paid ad platforms
  if (params.clickIdType === "fbclid") return "meta_ads";
  if (params.clickIdType === "gclid") return "google_ads";
  if (params.clickIdType === "ttclid") return "tiktok_ads";
  if (params.clickIdType === "li_fat_id") return "linkedin_ads";
  if (params.clickIdType === "sclid") return "snapchat_ads";

  // 2. Explicit UTM source + medium classification
  if (src) {
    if (/facebook|fb|instagram|ig|meta/.test(src)) {
      return isPaidMedium || src.includes("ads") ? "meta_ads" : "social_organic";
    }
    if (/google|adwords|youtube/.test(src)) {
      return isPaidMedium || src.includes("ads") ? "google_ads" : "organic_search";
    }
    if (/tiktok|tt/.test(src)) {
      return isPaidMedium || src.includes("ads") ? "tiktok_ads" : "social_organic";
    }
    if (/linkedin|li/.test(src)) {
      return isPaidMedium || src.includes("ads") ? "linkedin_ads" : "social_organic";
    }
    if (/snapchat|snap/.test(src)) {
      return isPaidMedium || src.includes("ads") ? "snapchat_ads" : "social_organic";
    }
    if (isPaidMedium) return "meta_ads";
  }

  // 3. Referrer fallback
  if (ref && !ref.includes("artwork-adv.com") && !ref.includes("localhost")) {
    if (/google\.|bing\.|duckduckgo\.|yahoo\.|yandex\./.test(ref)) return "organic_search";
    if (/facebook\.|instagram\.|fb\.|l\.instagram|t\.co|x\.com|twitter\.|linkedin\.|tiktok\.|youtube\.|youtu\.be|snapchat\./.test(ref)) {
      return "social_organic";
    }
    return "referral";
  }

  return "direct";
}

export async function recordVisitorEvent(
  supabase: SupabaseClient,
  rawInput: unknown,
  context: {
    ip: string;
    userAgent?: string | null;
    country?: string | null;
    city?: string | null;
  }
): Promise<{ ok: boolean; status: number; error?: string }> {
  const parsed = VisitorEventInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, status: 400, error: parsed.error.issues[0]?.message || "Invalid event" };
  }
  const d = parsed.data;
  const uaInfo = parseUserAgentInfo(context.userAgent);
  const referrerHost = extractReferrerHost(d.referrer);

  let clickIdType: ClickIdType | null = null;
  let clickId: string | null = null;
  if (d.fbclid) {
    clickIdType = "fbclid";
    clickId = d.fbclid;
  } else if (d.gclid) {
    clickIdType = "gclid";
    clickId = d.gclid;
  } else if (d.ttclid) {
    clickIdType = "ttclid";
    clickId = d.ttclid;
  } else if (d.liFatId) {
    clickIdType = "li_fat_id";
    clickId = d.liFatId;
  } else if (d.sclid) {
    clickIdType = "sclid";
    clickId = d.sclid;
  }

  const channel = classifyTrafficChannel({
    utmSource: d.utmSource,
    utmMedium: d.utmMedium,
    clickIdType,
    referrerHost,
  });

  const { error } = await supabase.from("visitor_events").insert({
    visitor_ip: context.ip.slice(0, 64),
    ip_hash: hashVisitorIp(context.ip),
    session_id: d.sessionId,
    event_type: d.eventType,
    path: d.path,
    category: d.category || null,
    project_slug: d.projectSlug || null,
    referrer: d.referrer || null,
    referrer_host: referrerHost,
    channel,
    utm_source: d.utmSource || null,
    utm_medium: d.utmMedium || null,
    utm_campaign: d.utmCampaign || null,
    utm_content: d.utmContent || null,
    utm_term: d.utmTerm || null,
    click_id_type: clickIdType,
    click_id: clickId,
    country: context.country ? context.country.slice(0, 80) : null,
    city: context.city ? decodeURIComponent(context.city).slice(0, 80) : null,
    device_type: uaInfo.deviceType,
    browser: uaInfo.browser,
    os: uaInfo.os,
    user_agent: context.userAgent ? context.userAgent.slice(0, 400) : null,
    is_bot: uaInfo.isBot,
    metadata: d.metadata || {},
  });

  if (error) {
    return { ok: false, status: 500, error: error.message };
  }
  return { ok: true, status: 201 };
}

export async function recordServerError(
  supabase: SupabaseClient,
  rawInput: unknown,
  context?: { ip?: string | null; userAgent?: string | null }
): Promise<{ ok: boolean; status: number; error?: string }> {
  const parsed = ServerErrorInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, status: 400, error: parsed.error.issues[0]?.message || "Invalid error payload" };
  }
  const d = parsed.data;

  const { error } = await supabase.from("server_error_logs").insert({
    source: d.source,
    severity: d.severity,
    route: d.route,
    method: d.method.toUpperCase(),
    status_code: d.statusCode,
    error_message: d.errorMessage,
    stack_preview: d.stackPreview || null,
    visitor_ip: context?.ip ? context.ip.slice(0, 64) : null,
    user_agent: context?.userAgent ? context.userAgent.slice(0, 400) : null,
    metadata: d.metadata || {},
  });

  if (error) {
    return { ok: false, status: 500, error: error.message };
  }
  return { ok: true, status: 201 };
}

export function normalizeTrackingPixels(raw: unknown): TrackingPixelsConfig {
  const parsed = TrackingPixelsSchema.safeParse(raw && typeof raw === "object" ? raw : {});
  if (!parsed.success) return { ...DEFAULT_TRACKING_PIXELS_CONFIG };
  const updatedAt =
    raw && typeof raw === "object" && typeof (raw as Record<string, unknown>).updatedAt === "string"
      ? ((raw as Record<string, unknown>).updatedAt as string)
      : undefined;
  return { ...parsed.data, updatedAt };
}

export async function fetchTrackingPixels(supabase: SupabaseClient): Promise<TrackingPixelsConfig> {
  const { data, error } = await supabase
    .from("site_content")
    .select("content, updated_at")
    .eq("section_key", TRACKING_PIXELS_SECTION_KEY)
    .maybeSingle();

  if (error || !data) return { ...DEFAULT_TRACKING_PIXELS_CONFIG };
  const normalized = normalizeTrackingPixels(data.content);
  return {
    ...normalized,
    updatedAt: typeof data.updated_at === "string" ? data.updated_at : normalized.updatedAt,
  };
}

export async function saveTrackingPixels(
  supabase: SupabaseClient,
  rawInput: unknown,
  actorEmail = "admin@art-work.agency"
): Promise<{ ok: boolean; status: number; data?: TrackingPixelsConfig; error?: string }> {
  const parsed = TrackingPixelsSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, status: 400, error: parsed.error.issues[0]?.message || "Invalid pixels config" };
  }

  const nowIso = new Date().toISOString();
  const payload: TrackingPixelsConfig = { ...parsed.data, updatedAt: nowIso };

  const { data: existing } = await supabase
    .from("site_content")
    .select("version")
    .eq("section_key", TRACKING_PIXELS_SECTION_KEY)
    .maybeSingle();

  const nextVersion = (existing?.version || 0) + 1;

  const { error } = await supabase.from("site_content").upsert(
    {
      section_key: TRACKING_PIXELS_SECTION_KEY,
      content: payload,
      status: "published",
      version: nextVersion,
      updated_by: actorEmail,
      updated_at: nowIso,
    },
    { onConflict: "section_key" }
  );

  if (error) return { ok: false, status: 500, error: error.message };
  return { ok: true, status: 200, data: payload };
}

function mapCampaignRow(row: Record<string, unknown>): MediaCampaignRecord {
  return {
    id: String(row.id),
    name: String(row.name || ""),
    platform: (row.platform as MediaCampaignRecord["platform"]) || "meta",
    utmCampaign: String(row.utm_campaign || ""),
    landingPath: String(row.landing_path || "/"),
    status: (row.status as MediaCampaignRecord["status"]) || "active",
    currency: String(row.currency || "EGP"),
    budget: Number(row.budget || 0),
    spent: Number(row.spent || 0),
    impressions: Number(row.impressions || 0),
    clicks: Number(row.clicks || 0),
    targetLeads: Number(row.target_leads || 0),
    notes: String(row.notes || ""),
    startDate: (row.start_date as string | null) ?? null,
    endDate: (row.end_date as string | null) ?? null,
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

export async function createMediaCampaign(
  supabase: SupabaseClient,
  rawInput: unknown
): Promise<{ ok: boolean; status: number; data?: MediaCampaignRecord; error?: string }> {
  const parsed = MediaCampaignInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, status: 400, error: parsed.error.issues[0]?.message || "Invalid campaign" };
  }
  const d = parsed.data;
  const { data, error } = await supabase
    .from("media_campaigns")
    .insert({
      name: d.name,
      platform: d.platform,
      utm_campaign: d.utmCampaign,
      landing_path: d.landingPath,
      status: d.status,
      currency: d.currency,
      budget: d.budget,
      spent: d.spent,
      impressions: d.impressions,
      clicks: d.clicks,
      target_leads: d.targetLeads,
      notes: d.notes,
      start_date: d.startDate || null,
      end_date: d.endDate || null,
    })
    .select("*")
    .single();

  if (error || !data) {
    return { ok: false, status: 500, error: error?.message || "Failed to create campaign" };
  }
  return { ok: true, status: 201, data: mapCampaignRow(data as Record<string, unknown>) };
}

export async function updateMediaCampaign(
  supabase: SupabaseClient,
  id: string,
  rawInput: unknown
): Promise<{ ok: boolean; status: number; data?: MediaCampaignRecord; error?: string }> {
  const parsed = MediaCampaignInputSchema.partial().safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, status: 400, error: parsed.error.issues[0]?.message || "Invalid update" };
  }
  const d = parsed.data;
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (d.name !== undefined) patch.name = d.name;
  if (d.platform !== undefined) patch.platform = d.platform;
  if (d.utmCampaign !== undefined) patch.utm_campaign = d.utmCampaign;
  if (d.landingPath !== undefined) patch.landing_path = d.landingPath;
  if (d.status !== undefined) patch.status = d.status;
  if (d.currency !== undefined) patch.currency = d.currency;
  if (d.budget !== undefined) patch.budget = d.budget;
  if (d.spent !== undefined) patch.spent = d.spent;
  if (d.impressions !== undefined) patch.impressions = d.impressions;
  if (d.clicks !== undefined) patch.clicks = d.clicks;
  if (d.targetLeads !== undefined) patch.target_leads = d.targetLeads;
  if (d.notes !== undefined) patch.notes = d.notes;
  if (d.startDate !== undefined) patch.start_date = d.startDate || null;
  if (d.endDate !== undefined) patch.end_date = d.endDate || null;

  const { data, error } = await supabase
    .from("media_campaigns")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return { ok: false, status: 500, error: error?.message || "Failed to update campaign" };
  }
  return { ok: true, status: 200, data: mapCampaignRow(data as Record<string, unknown>) };
}

export async function deleteMediaCampaign(
  supabase: SupabaseClient,
  id: string
): Promise<{ ok: boolean; status: number; error?: string }> {
  const { error } = await supabase.from("media_campaigns").delete().eq("id", id);
  if (error) return { ok: false, status: 500, error: error.message };
  return { ok: true, status: 200 };
}

export async function resolveServerErrorLog(
  supabase: SupabaseClient,
  id: number,
  resolved: boolean,
  actorEmail = "admin@art-work.agency"
): Promise<{ ok: boolean; status: number; error?: string }> {
  const { error } = await supabase
    .from("server_error_logs")
    .update({
      resolved,
      resolved_at: resolved ? new Date().toISOString() : null,
      resolved_by: resolved ? actorEmail : null,
    })
    .eq("id", id);

  if (error) return { ok: false, status: 500, error: error.message };
  return { ok: true, status: 200 };
}

function getRangeHours(range: AnalyticsRangeKey): number | null {
  switch (range) {
    case "24h":
      return 24;
    case "7d":
      return 24 * 7;
    case "30d":
      return 24 * 30;
    case "90d":
      return 24 * 90;
    case "all":
      return null;
    default:
      return 24 * 7;
  }
}

export async function fetchAnalyticsDashboard(
  supabase: SupabaseClient,
  range: AnalyticsRangeKey = "7d"
): Promise<AnalyticsDashboardSummary> {
  const hours = getRangeHours(range);
  const sinceIso = hours ? new Date(Date.now() - hours * 3600 * 1000).toISOString() : null;

  let eventsQuery = supabase
    .from("visitor_events")
    .select(
      "id, visitor_ip, ip_hash, session_id, event_type, path, category, channel, utm_campaign, country, city, device_type, browser, user_agent, is_bot, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(10000);
  if (sinceIso) eventsQuery = eventsQuery.gte("created_at", sinceIso);

  let errorsQuery = supabase
    .from("server_error_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (sinceIso) errorsQuery = errorsQuery.gte("created_at", sinceIso);

  const [
    eventsRes,
    campaignsRes,
    errorsRes,
    pixels,
    inquiriesRes,
    projectsRes,
    companiesRes,
    auditRecentRes,
    auditCountRes,
    visitorTotalCountRes,
  ] = await Promise.all([
    eventsQuery,
    supabase.from("media_campaigns").select("*").order("updated_at", { ascending: false }).limit(200),
    errorsQuery,
    fetchTrackingPixels(supabase),
    supabase
      .from("inquiries")
      .select("id, full_name, service_type, status, created_at")
      .order("created_at", { ascending: false })
      .limit(500),
    supabase
      .from("projects")
      .select("id, category, status, featured, cover_image_url, images, pdf_url, youtube_url, facebook_url")
      .limit(1000),
    supabase.from("companies").select("id, logo_url, is_active").limit(500),
    supabase
      .from("content_audit_logs")
      .select("id, entity_type, entity_id, action, actor_email, created_at")
      .order("created_at", { ascending: false })
      .limit(25),
    supabase.from("content_audit_logs").select("id", { count: "exact", head: true }),
    supabase.from("visitor_events").select("id", { count: "exact", head: true }),
  ]);

  const events = (eventsRes.data || []) as Array<Record<string, unknown>>;
  const campaignsRaw = ((campaignsRes.data || []) as Array<Record<string, unknown>>).map(
    mapCampaignRow
  );
  const errorsRaw: ServerErrorLogRecord[] = (
    (errorsRes.data || []) as Array<Record<string, unknown>>
  ).map((row) => ({
    id: Number(row.id),
    source: (row.source as ServerErrorLogRecord["source"]) || "web",
    severity: (row.severity as ServerErrorLogRecord["severity"]) || "error",
    route: String(row.route || "/"),
    method: String(row.method || "GET"),
    statusCode: Number(row.status_code || 500),
    errorMessage: String(row.error_message || ""),
    stackPreview: (row.stack_preview as string | null) ?? null,
    visitorIp: (row.visitor_ip as string | null) ?? null,
    userAgent: (row.user_agent as string | null) ?? null,
    resolved: Boolean(row.resolved),
    resolvedAt: (row.resolved_at as string | null) ?? null,
    resolvedBy: (row.resolved_by as string | null) ?? null,
    metadata: (row.metadata as Record<string, unknown>) || {},
    createdAt: String(row.created_at || new Date().toISOString()),
  }));

  // Aggregate metrics
  let totalPageViews = 0;
  let botHits = 0;
  let totalConversions = 0;
  let whatsappClicks = 0;
  let phoneEmailClicks = 0;
  let briefSubmissions = 0;
  let paidVisits = 0;

  const uniqueIpSet = new Set<string>();
  const ipSessionMap = new Map<string, Set<string>>();
  const ipStatsMap = new Map<
    string,
    {
      visitorIp: string;
      ipHash: string;
      country: string;
      city: string;
      deviceType: VisitorDeviceType;
      browser: string;
      channel: TrafficChannel;
      utmCampaign: string | null;
      pageViews: number;
      conversions: number;
      lastPath: string;
      firstSeen: string;
      lastSeen: string;
    }
  >();

  const channelMap = new Map<
    TrafficChannel,
    { visits: number; ips: Set<string>; conversions: number; whatsapp: number; briefs: number }
  >();
  const campaignStatsMap = new Map<
    string,
    {
      originalName: string;
      channel: TrafficChannel;
      visits: number;
      ips: Set<string>;
      whatsapp: number;
      briefs: number;
      conversions: number;
    }
  >();
  const pageMap = new Map<string, { views: number; ips: Set<string>; conversions: number }>();
  const categoryMap = new Map<string, { clicks: number; ips: Set<string> }>();
  const countryMap = new Map<string, { visits: number; ips: Set<string> }>();
  const deviceMap = new Map<VisitorDeviceType, number>();
  const botIpMap = new Map<
    string,
    { visitorIp: string; country: string; hits: number; userAgent: string; lastPath: string; lastSeen: string }
  >();
  const dailyMap = new Map<
    string,
    { pageViews: number; ips: Set<string>; conversions: number; errors: number }
  >();

  const dayBucket = (iso: string) =>
    range === "24h" ? iso.slice(0, 13) + ":00" : iso.slice(0, 10);

  for (const ev of events) {
    const isBot = Boolean(ev.is_bot) || ev.device_type === "bot";
    if (isBot) {
      botHits++;
      deviceMap.set("bot", (deviceMap.get("bot") || 0) + 1);
      const bIp = String(ev.visitor_ip || "unknown");
      const bCountry = ev.country ? String(ev.country) : "Unknown";
      const bPath = String(ev.path || "/");
      const bUa = ev.user_agent ? String(ev.user_agent) : "Automated Crawler";
      const bAt = String(ev.created_at || new Date().toISOString());
      const prevBot = botIpMap.get(bIp);
      if (!prevBot) {
        botIpMap.set(bIp, {
          visitorIp: bIp,
          country: bCountry,
          hits: 1,
          userAgent: bUa,
          lastPath: bPath,
          lastSeen: bAt,
        });
      } else {
        prevBot.hits++;
        if (bAt > prevBot.lastSeen) {
          prevBot.lastSeen = bAt;
          prevBot.lastPath = bPath;
        }
      }
      continue;
    }

    const ip = String(ev.visitor_ip || "unknown");
    const ipHash = String(ev.ip_hash || ip);
    const sessionId = String(ev.session_id || ipHash);
    const eventType = String(ev.event_type || "page_view");
    const path = String(ev.path || "/");
    const channel = (ev.channel as TrafficChannel) || "direct";
    const utmCampaign = ev.utm_campaign ? String(ev.utm_campaign).trim() : null;
    const country = ev.country ? String(ev.country) : "Unknown";
    const city = ev.city ? String(ev.city) : "";
    const deviceType = (ev.device_type as VisitorDeviceType) || "desktop";
    const browser = ev.browser ? String(ev.browser) : "Other";
    const createdAt = String(ev.created_at || new Date().toISOString());
    const bucket = dayBucket(createdAt);

    uniqueIpSet.add(ipHash);
    if (!ipSessionMap.has(ipHash)) ipSessionMap.set(ipHash, new Set());
    ipSessionMap.get(ipHash)!.add(sessionId);

    const existingIp = ipStatsMap.get(ipHash);
    if (!existingIp) {
      ipStatsMap.set(ipHash, {
        visitorIp: ip,
        ipHash,
        country,
        city,
        deviceType,
        browser,
        channel,
        utmCampaign,
        pageViews: eventType === "page_view" ? 1 : 0,
        conversions: CONVERSION_EVENTS.has(eventType) ? 1 : 0,
        lastPath: path,
        firstSeen: createdAt,
        lastSeen: createdAt,
      });
    } else {
      if (eventType === "page_view") existingIp.pageViews++;
      if (CONVERSION_EVENTS.has(eventType)) existingIp.conversions++;
      if (createdAt < existingIp.firstSeen) existingIp.firstSeen = createdAt;
      if (createdAt > existingIp.lastSeen) {
        existingIp.lastSeen = createdAt;
        existingIp.lastPath = path;
      }
      if (!existingIp.utmCampaign && utmCampaign) existingIp.utmCampaign = utmCampaign;
    }

    if (!dailyMap.has(bucket)) {
      dailyMap.set(bucket, { pageViews: 0, ips: new Set(), conversions: 0, errors: 0 });
    }
    const dayRow = dailyMap.get(bucket)!;
    dayRow.ips.add(ipHash);

    if (!channelMap.has(channel)) {
      channelMap.set(channel, { visits: 0, ips: new Set(), conversions: 0, whatsapp: 0, briefs: 0 });
    }
    const chRow = channelMap.get(channel)!;
    chRow.ips.add(ipHash);

    if (eventType === "page_view") {
      totalPageViews++;
      dayRow.pageViews++;
      chRow.visits++;
      if (PAID_CHANNELS.has(channel)) paidVisits++;

      deviceMap.set(deviceType, (deviceMap.get(deviceType) || 0) + 1);

      if (!pageMap.has(path)) pageMap.set(path, { views: 0, ips: new Set(), conversions: 0 });
      const pRow = pageMap.get(path)!;
      pRow.views++;
      pRow.ips.add(ipHash);

      if (!countryMap.has(country)) countryMap.set(country, { visits: 0, ips: new Set() });
      const cRow = countryMap.get(country)!;
      cRow.visits++;
      cRow.ips.add(ipHash);
    }

    if (CONVERSION_EVENTS.has(eventType)) {
      totalConversions++;
      dayRow.conversions++;
      chRow.conversions++;
      if (eventType === "whatsapp_click") {
        whatsappClicks++;
        chRow.whatsapp++;
      } else if (eventType === "brief_submit") {
        briefSubmissions++;
        chRow.briefs++;
      } else {
        phoneEmailClicks++;
      }
      if (!pageMap.has(path)) pageMap.set(path, { views: 0, ips: new Set(), conversions: 0 });
      pageMap.get(path)!.conversions++;
    }

    if (ev.category) {
      const cat = String(ev.category).toLowerCase();
      if (!categoryMap.has(cat)) categoryMap.set(cat, { clicks: 0, ips: new Set() });
      const catRow = categoryMap.get(cat)!;
      catRow.clicks++;
      catRow.ips.add(ipHash);
    }

    if (utmCampaign) {
      const key = utmCampaign.toLowerCase();
      if (!campaignStatsMap.has(key)) {
        campaignStatsMap.set(key, {
          originalName: utmCampaign,
          channel,
          visits: 0,
          ips: new Set(),
          whatsapp: 0,
          briefs: 0,
          conversions: 0,
        });
      }
      const cs = campaignStatsMap.get(key)!;
      cs.ips.add(ipHash);
      if (eventType === "page_view") cs.visits++;
      if (CONVERSION_EVENTS.has(eventType)) {
        cs.conversions++;
        if (eventType === "whatsapp_click") cs.whatsapp++;
        if (eventType === "brief_submit") cs.briefs++;
      }
    }
  }

  for (const err of errorsRaw) {
    const b = dayBucket(err.createdAt);
    if (!dailyMap.has(b)) {
      dailyMap.set(b, { pageViews: 0, ips: new Set(), conversions: 0, errors: 0 });
    }
    dailyMap.get(b)!.errors++;
  }

  let returningVisitorsByIp = 0;
  for (const sessions of ipSessionMap.values()) {
    if (sessions.size > 1) returningVisitorsByIp++;
  }

  const uniqueVisitorsByIp = uniqueIpSet.size;
  const conversionRatePct =
    uniqueVisitorsByIp > 0 ? Number(((totalConversions / uniqueVisitorsByIp) * 100).toFixed(2)) : 0;
  const paidTrafficSharePct =
    totalPageViews > 0 ? Number(((paidVisits / totalPageViews) * 100).toFixed(1)) : 0;

  // Match tracked campaigns with live UTM attribution
  const trackedUtmKeys = new Set<string>();
  const campaigns: MediaCampaignWithAttribution[] = campaignsRaw.map((c) => {
    const key = c.utmCampaign.trim().toLowerCase();
    trackedUtmKeys.add(key);
    const stats = campaignStatsMap.get(key);
    const landedVisits = stats?.visits || 0;
    const uniqueIps = stats?.ips.size || 0;
    const wa = stats?.whatsapp || 0;
    const briefs = stats?.briefs || 0;
    const convs = stats?.conversions || 0;
    const ctrPct = c.impressions > 0 ? Number(((c.clicks / c.impressions) * 100).toFixed(2)) : 0;
    const lpvRatePct = c.clicks > 0 ? Number(((landedVisits / c.clicks) * 100).toFixed(1)) : 0;
    const cvrPct = landedVisits > 0 ? Number(((convs / landedVisits) * 100).toFixed(2)) : 0;
    const cpc = c.clicks > 0 ? Number((c.spent / c.clicks).toFixed(2)) : 0;
    const cpl = convs > 0 ? Number((c.spent / convs).toFixed(2)) : 0;

    return {
      ...c,
      landedVisits,
      uniqueIps,
      whatsappClicks: wa,
      briefSubmits: briefs,
      totalConversions: convs,
      ctrPct,
      lpvRatePct,
      cvrPct,
      cpc,
      cpl,
    };
  });

  const untrackedUtmCampaigns = Array.from(campaignStatsMap.entries())
    .filter(([key]) => !trackedUtmKeys.has(key))
    .map(([, val]) => ({
      utmCampaign: val.originalName,
      channel: val.channel,
      visits: val.visits,
      uniqueIps: val.ips.size,
      conversions: val.conversions,
      cvrPct: val.visits > 0 ? Number(((val.conversions / val.visits) * 100).toFixed(2)) : 0,
    }))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 15);

  const totalAdSpend = campaigns.reduce((sum, c) => sum + c.spent, 0);
  const totalAdBudget = campaigns.reduce((sum, c) => sum + c.budget, 0);
  const campaignConversions = campaigns.reduce((sum, c) => sum + c.totalConversions, 0);
  const blendedCpl =
    campaignConversions > 0
      ? Number((totalAdSpend / campaignConversions).toFixed(2))
      : totalConversions > 0 && totalAdSpend > 0
        ? Number((totalAdSpend / totalConversions).toFixed(2))
        : 0;

  const channels: ChannelBreakdownRow[] = Array.from(channelMap.entries())
    .map(([channel, row]) => ({
      channel,
      label: CHANNEL_LABELS[channel] || channel,
      visits: row.visits,
      uniqueIps: row.ips.size,
      conversions: row.conversions,
      whatsappClicks: row.whatsapp,
      briefSubmits: row.briefs,
      cvrPct: row.ips.size > 0 ? Number(((row.conversions / row.ips.size) * 100).toFixed(2)) : 0,
      sharePct: totalPageViews > 0 ? Number(((row.visits / totalPageViews) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.visits - a.visits);

  const topIps: IpVisitorSummary[] = Array.from(ipStatsMap.values())
    .map((item) => ({
      ...item,
      isReturning: (ipSessionMap.get(item.ipHash)?.size || 0) > 1,
      isSuspicious: item.pageViews >= 80 && item.conversions === 0,
    }))
    .sort((a, b) => b.pageViews - a.pageViews || b.lastSeen.localeCompare(a.lastSeen))
    .slice(0, 50);

  const topPages = Array.from(pageMap.entries())
    .map(([path, row]) => ({
      path,
      views: row.views,
      uniqueIps: row.ips.size,
      conversions: row.conversions,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 12);

  const topCategories = Array.from(categoryMap.entries())
    .map(([category, row]) => ({
      category,
      clicks: row.clicks,
      uniqueIps: row.ips.size,
    }))
    .sort((a, b) => b.clicks - a.clicks);

  const countries = Array.from(countryMap.entries())
    .map(([country, row]) => ({
      country,
      visits: row.visits,
      uniqueIps: row.ips.size,
    }))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 10);

  const totalDeviceCount = Array.from(deviceMap.values()).reduce((a, b) => a + b, 0);
  const devices = Array.from(deviceMap.entries())
    .map(([device, count]) => ({
      device,
      count,
      sharePct: totalDeviceCount > 0 ? Number(((count / totalDeviceCount) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const dailyTrend: DailyAnalyticsPoint[] = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, row]) => ({
      date,
      pageViews: row.pageViews,
      uniqueIps: row.ips.size,
      conversions: row.conversions,
      errors: row.errors,
    }));

  const unresolvedErrors = errorsRaw.filter((e) => !e.resolved).length;
  const criticalErrors = errorsRaw.filter((e) => !e.resolved && e.severity === "critical").length;
  const totalRequestsApprox = Math.max(1, totalPageViews + errorsRaw.length);
  const errorRatePct = Number(((errorsRaw.length / totalRequestsApprox) * 100).toFixed(2));

  // Aggregate real historical leads from public.inquiries
  const inquiryRows = (inquiriesRes.data || []) as Array<Record<string, unknown>>;
  const serviceCounts = new Map<string, number>();
  let pendingLeads = 0;
  let contactedLeads = 0;
  let resolvedLeads = 0;
  let inquiriesInRange = 0;

  for (const inq of inquiryRows) {
    const st = String(inq.status || "pending").toLowerCase();
    if (st === "contacted") contactedLeads++;
    else if (st === "resolved" || st === "closed" || st === "completed") resolvedLeads++;
    else pendingLeads++;

    const svc = String(inq.service_type || "General Inquiry");
    serviceCounts.set(svc, (serviceCounts.get(svc) || 0) + 1);

    const cAt = String(inq.created_at || "");
    if (!sinceIso || (cAt && cAt >= sinceIso)) {
      inquiriesInRange++;
    }
  }

  // Merge historical inquiries into briefSubmissions KPI if higher than tracked beacon events
  const effectiveBriefSubmissions = Math.max(briefSubmissions, inquiriesInRange);
  const effectiveTotalConversions =
    whatsappClicks + phoneEmailClicks + effectiveBriefSubmissions;
  const effectiveConversionRatePct =
    uniqueVisitorsByIp > 0
      ? Number(((effectiveTotalConversions / uniqueVisitorsByIp) * 100).toFixed(2))
      : 0;

  // Aggregate real portfolio & media storage inventory (Namecheap vs Supabase vs YouTube/FB)
  const projectRows = (projectsRes.data || []) as Array<Record<string, unknown>>;
  const companyRows = (companiesRes.data || []) as Array<Record<string, unknown>>;
  const projCatMap = new Map<string, number>();
  let publishedProjects = 0;
  let featuredProjects = 0;
  let namecheapMediaUrls = 0;
  let supabaseStorageUrls = 0;
  let youtubeUrls = 0;
  let facebookUrls = 0;
  let pdfCount = 0;

  const inspectMediaUrl = (urlVal: unknown) => {
    if (typeof urlVal !== "string" || !urlVal) return;
    if (urlVal.includes("media.artwork-adv.com")) namecheapMediaUrls++;
    else if (urlVal.includes("supabase.co/storage")) supabaseStorageUrls++;
  };

  for (const proj of projectRows) {
    if (proj.status === "published") publishedProjects++;
    if (proj.featured) featuredProjects++;
    const cat = String(proj.category || "other").toLowerCase();
    projCatMap.set(cat, (projCatMap.get(cat) || 0) + 1);
    if (proj.youtube_url) youtubeUrls++;
    if (proj.facebook_url) facebookUrls++;
    if (proj.pdf_url) {
      pdfCount++;
      inspectMediaUrl(proj.pdf_url);
    }
    inspectMediaUrl(proj.cover_image_url);
    if (Array.isArray(proj.images)) {
      for (const img of proj.images) inspectMediaUrl(img);
    }
  }
  for (const comp of companyRows) {
    inspectMediaUrl(comp.logo_url);
  }

  const recentAuditRows = ((auditRecentRes.data || []) as Array<Record<string, unknown>>).map(
    (row) => ({
      id: String(row.id),
      entityType: String(row.entity_type || "system"),
      entityId: String(row.entity_id || ""),
      action: String(row.action || "update"),
      actorEmail: String(row.actor_email || "system"),
      createdAt: String(row.created_at || new Date().toISOString()),
    })
  );

  const botIps = Array.from(botIpMap.values())
    .sort((a, b) => b.hits - a.hits || b.lastSeen.localeCompare(a.lastSeen))
    .slice(0, 30);

  return {
    range,
    generatedAt: new Date().toISOString(),
    kpis: {
      totalPageViews,
      uniqueVisitorsByIp,
      returningVisitorsByIp,
      botHits,
      totalConversions: effectiveTotalConversions,
      whatsappClicks,
      phoneEmailClicks,
      briefSubmissions: effectiveBriefSubmissions,
      conversionRatePct: effectiveConversionRatePct,
      paidVisits,
      paidTrafficSharePct,
      totalAdSpend,
      totalAdBudget,
      blendedCpl,
      unresolvedErrors,
      criticalErrors,
      totalErrorsInRange: errorsRaw.length,
      errorRatePct,
    },
    dailyTrend,
    channels,
    campaigns,
    untrackedUtmCampaigns,
    topIps,
    topPages,
    topCategories,
    countries,
    devices,
    recentErrors: errorsRaw.slice(0, 60),
    pixels,
    botIps,
    historicalLeads: {
      totalAllTime: inquiryRows.length,
      pending: pendingLeads,
      contacted: contactedLeads,
      resolved: resolvedLeads,
      byService: Array.from(serviceCounts.entries())
        .map(([serviceType, count]) => ({ serviceType, count }))
        .sort((a, b) => b.count - a.count),
      recent: inquiryRows.slice(0, 10).map((r) => ({
        id: String(r.id),
        fullName: String(r.full_name || "Client"),
        serviceType: String(r.service_type || "General"),
        status: String(r.status || "pending"),
        createdAt: String(r.created_at || ""),
      })),
    },
    portfolioInventory: {
      totalProjects: projectRows.length,
      publishedProjects,
      featuredProjects,
      totalCompanies: companyRows.length,
      byCategory: Array.from(projCatMap.entries())
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count),
      storageBreakdown: {
        namecheapMediaUrls,
        supabaseStorageUrls,
        youtubeUrls,
        facebookUrls,
        pdfCount,
      },
    },
    serverActivity: {
      totalAuditLogs: auditCountRes.count ?? recentAuditRows.length,
      recent: recentAuditRows,
    },
    dbTableCounts: {
      projects: projectRows.length,
      companies: companyRows.length,
      inquiries: inquiryRows.length,
      visitorEvents: visitorTotalCountRes.count ?? events.length,
      mediaCampaigns: campaignsRaw.length,
      serverErrors: errorsRaw.length,
      auditLogs: auditCountRes.count ?? recentAuditRows.length,
    },
  };
}
