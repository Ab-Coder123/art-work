import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_SITE_MODES,
  DEFAULT_CHRISTMAS_MODE_CONFIG,
} from "@art-work/types";
import {
  normalizeSiteModes,
  createInMemoryModesRepository,
  fetchSiteModes,
  updateSiteModes,
} from "../src/index";

describe("Seasonal Site Modes & Christmas Mode Contract", () => {
  it("1. defaults safely to disabled Normal Mode (activeMode: none)", async () => {
    const repo = createInMemoryModesRepository();
    const res = await fetchSiteModes(repo);

    assert.equal(res.ok, true);
    assert.equal(res.status, 200);
    assert.equal(res.data?.activeMode, "none");
    assert.equal(res.data?.christmas.enabled, false);
    assert.equal(res.data?.christmas.snowfall, DEFAULT_CHRISTMAS_MODE_CONFIG.snowfall);
    assert.equal(res.data?.christmas.headerLights, true);
    assert.equal(res.data?.christmas.logoSantaHat, true);
    assert.equal(res.data?.christmas.greetingBanner, true);
  });

  it("2. normalizes partial/malformed input and synchronizes activeMode with christmas.enabled", () => {
    const enabledResult = normalizeSiteModes({
      christmas: {
        enabled: true,
        snowIntensity: "medium",
        greetingEn: "Happy Holidays from Art Work!",
      },
    });
    assert.equal(enabledResult.activeMode, "christmas");
    assert.equal(enabledResult.christmas.enabled, true);
    assert.equal(enabledResult.christmas.snowIntensity, "medium");
    assert.equal(enabledResult.christmas.greetingEn, "Happy Holidays from Art Work!");
    assert.equal(enabledResult.christmas.greetingAr, DEFAULT_SITE_MODES.christmas.greetingAr);

    const malformedResult = normalizeSiteModes("not-an-object");
    assert.equal(malformedResult.activeMode, "none");
    assert.equal(malformedResult.christmas.enabled, false);
  });

  it("3. persists toggling Christmas Mode ON and OFF with version tracking", async () => {
    const repo = createInMemoryModesRepository();

    const turnOn = await updateSiteModes(
      {
        activeMode: "christmas",
        christmas: {
          ...DEFAULT_CHRISTMAS_MODE_CONFIG,
          enabled: true,
          snowIntensity: "medium",
          logoSantaHat: true,
        },
      },
      repo,
      "admin@art-work.agency"
    );

    assert.equal(turnOn.ok, true);
    assert.equal(turnOn.status, 200);
    assert.equal(turnOn.data?.modes.activeMode, "christmas");
    assert.equal(turnOn.data?.modes.christmas.enabled, true);
    assert.equal(turnOn.data?.version, 2);

    const turnOff = await updateSiteModes(
      {
        activeMode: "none",
        christmas: {
          ...DEFAULT_CHRISTMAS_MODE_CONFIG,
          enabled: false,
        },
      },
      repo,
      "admin@art-work.agency"
    );

    assert.equal(turnOff.ok, true);
    assert.equal(turnOff.data?.modes.activeMode, "none");
    assert.equal(turnOff.data?.modes.christmas.enabled, false);
    assert.equal(turnOff.data?.version, 3);
  });

  it("4. enforces Admin /modes page, CSRF API route, lazy loading, and Zero-DOM GC snow canvas", () => {
    const rootDir = path.resolve(process.cwd(), "../..");
    const sidebarSrc = fs.readFileSync(
      path.join(rootDir, "apps/admin/src/components/AdminSidebar.tsx"),
      "utf8"
    );
    const adminModesPageSrc = fs.readFileSync(
      path.join(rootDir, "apps/admin/src/app/modes/page.tsx"),
      "utf8"
    );
    const adminModesApiSrc = fs.readFileSync(
      path.join(rootDir, "apps/admin/src/app/api/modes/route.ts"),
      "utf8"
    );
    const hostSrc = fs.readFileSync(
      path.join(rootDir, "apps/artwork-app/src/components/modes/SeasonalModeHost.tsx"),
      "utf8"
    );
    const snowSrc = fs.readFileSync(
      path.join(rootDir, "apps/artwork-app/src/components/modes/ChristmasSnowCanvas.tsx"),
      "utf8"
    );

    assert.ok(sidebarSrc.includes('href: "/modes"'));
    assert.ok(adminModesPageSrc.includes('role="switch"'));
    assert.ok(adminModesPageSrc.includes('apiFetchWithCsrf("/api/modes"'));
    assert.ok(adminModesApiSrc.includes("verifyAdminSessionFromCookies"));
    assert.ok(adminModesApiSrc.includes("requireWriteAccess: true"));
    assert.ok(hostSrc.includes("next/dynamic"));
    assert.ok(hostSrc.includes("ssr: false"));
    assert.ok(!snowSrc.includes("document.createElement"), "Snow canvas must respect Zero-DOM GC");
    assert.ok(snowSrc.includes("prefers-reduced-motion: reduce"));
  });
});
