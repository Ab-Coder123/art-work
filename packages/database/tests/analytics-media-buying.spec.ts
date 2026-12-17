import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  extractClientIpFromHeaders,
  hashVisitorIp,
  parseUserAgentInfo,
  classifyTrafficChannel,
  normalizeTrackingPixels,
  VisitorEventInputSchema,
  MediaCampaignInputSchema,
  ServerErrorInputSchema,
} from "../src/index";

describe("Analytics, IP Visitor Tracking, Media Buying & Server Error Monitoring", () => {
  it("1. extracts client IP from proxy headers and produces deterministic SHA-256 hash", () => {
    const headers = new Headers({
      "x-forwarded-for": "156.204.12.88, 10.0.0.1",
      "x-real-ip": "192.168.1.1",
    });
    const ip = extractClientIpFromHeaders(headers);
    assert.equal(ip, "156.204.12.88");
    assert.equal(hashVisitorIp(ip).length, 32);
    assert.equal(hashVisitorIp(ip), hashVisitorIp("156.204.12.88"));
    assert.notEqual(hashVisitorIp(ip), hashVisitorIp("41.44.10.2"));
  });

  it("2. classifies Media Buying paid ad click IDs, UTM channels, and organic traffic accurately", () => {
    assert.equal(classifyTrafficChannel({ clickIdType: "fbclid" }), "meta_ads");
    assert.equal(classifyTrafficChannel({ clickIdType: "gclid" }), "google_ads");
    assert.equal(classifyTrafficChannel({ clickIdType: "ttclid" }), "tiktok_ads");
    assert.equal(classifyTrafficChannel({ clickIdType: "li_fat_id" }), "linkedin_ads");
    assert.equal(
      classifyTrafficChannel({ utmSource: "instagram", utmMedium: "paid_social" }),
      "meta_ads"
    );
    assert.equal(
      classifyTrafficChannel({ utmSource: "google", utmMedium: "cpc" }),
      "google_ads"
    );
    assert.equal(
      classifyTrafficChannel({ referrerHost: "google.com" }),
      "organic_search"
    );
    assert.equal(classifyTrafficChannel({}), "direct");
  });

  it("3. parses devices, browsers, and filters bots cleanly", () => {
    const mobile = parseUserAgentInfo(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1"
    );
    assert.equal(mobile.deviceType, "mobile");
    assert.equal(mobile.isBot, false);

    const bot = parseUserAgentInfo("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)");
    assert.equal(bot.deviceType, "bot");
    assert.equal(bot.isBot, true);
  });

  it("4. validates visitor events, media buying campaigns, error logs, and pixel configs with Zod", () => {
    const ev = VisitorEventInputSchema.safeParse({
      eventType: "whatsapp_click",
      sessionId: "sess_12345",
      path: "/gallery",
      category: "booths",
      utmSource: "facebook",
      utmCampaign: "booths_q4",
    });
    assert.equal(ev.success, true);

    const camp = MediaCampaignInputSchema.safeParse({
      name: "Pharma Booths Q4",
      platform: "meta",
      utmCampaign: "pharma_booths_q4",
      budget: 25000,
      spent: 8500,
      clicks: 1200,
      impressions: 54000,
    });
    assert.equal(camp.success, true);

    const errLog = ServerErrorInputSchema.safeParse({
      source: "api",
      severity: "critical",
      route: "/api/contact/brief",
      method: "POST",
      statusCode: 500,
      errorMessage: "Database connection timeout",
    });
    assert.equal(errLog.success, true);

    const pixels = normalizeTrackingPixels({
      metaPixelId: "123456789012",
      ga4MeasurementId: "G-ABC12345",
      enabled: true,
    });
    assert.equal(pixels.metaPixelId, "123456789012");
    assert.equal(pixels.ga4MeasurementId, "G-ABC12345");
    assert.equal(pixels.tiktokPixelId, "");
  });

  it("5. verifies Admin /analytics UI, secured APIs, public tracker, pixels host, and SQL migration", () => {
    const rootDir = path.resolve(process.cwd(), "../..");
    const sidebarSrc = fs.readFileSync(
      path.join(rootDir, "apps/admin/src/components/AdminSidebar.tsx"),
      "utf8"
    );
    const analyticsApiSrc = fs.readFileSync(
      path.join(rootDir, "apps/admin/src/app/api/analytics/route.ts"),
      "utf8"
    );
    const campaignsApiSrc = fs.readFileSync(
      path.join(rootDir, "apps/admin/src/app/api/analytics/campaigns/route.ts"),
      "utf8"
    );
    const pixelsApiSrc = fs.readFileSync(
      path.join(rootDir, "apps/admin/src/app/api/analytics/pixels/route.ts"),
      "utf8"
    );
    const webLayoutSrc = fs.readFileSync(
      path.join(rootDir, "apps/artwork-app/src/app/layout.tsx"),
      "utf8"
    );
    const migrationPath = path.join(
      rootDir,
      "supabase/migrations/20261217000001_analytics_media_buying_and_errors.sql"
    );

    assert.ok(sidebarSrc.includes('href: "/analytics"'));
    assert.ok(analyticsApiSrc.includes("verifyAdminSessionFromCookies"));
    assert.ok(campaignsApiSrc.includes("requireWriteAccess: true"));
    assert.ok(pixelsApiSrc.includes("requireWriteAccess: true"));
    assert.ok(webLayoutSrc.includes("AnalyticsTracker"));
    assert.ok(webLayoutSrc.includes("TrackingPixelsHost"));
    assert.ok(fs.existsSync(migrationPath));
  });
});
