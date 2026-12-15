import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_SITE_MODES,
  DEFAULT_CHRISTMAS_MODE_CONFIG,
  DEFAULT_RAMADAN_MODE_CONFIG,
  DEFAULT_NEW_YEAR_MODE_CONFIG,
} from "@art-work/types";
import {
  normalizeSiteModes,
  createInMemoryModesRepository,
  fetchSiteModes,
  updateSiteModes,
} from "../src/index";

describe("Seasonal Site Modes (Christmas, Ramadan & New Year) Contract", () => {
  it("1. defaults safely to disabled Normal Mode (activeMode: none) with all 3 seasonal presets", async () => {
    const repo = createInMemoryModesRepository();
    const res = await fetchSiteModes(repo);

    assert.equal(res.ok, true);
    assert.equal(res.status, 200);
    assert.equal(res.data?.activeMode, "none");
    assert.equal(res.data?.christmas.enabled, false);
    assert.equal(res.data?.christmas.snowfall, DEFAULT_CHRISTMAS_MODE_CONFIG.snowfall);
    assert.equal(res.data?.christmas.headerLights, true);
    assert.equal(res.data?.christmas.lightsSize, "md");
    assert.equal(res.data?.christmas.headerSnowCap, true);
    assert.equal(res.data?.christmas.santaBackdrop, true);
    assert.equal(res.data?.christmas.logoSantaHat, true);
    assert.equal(res.data?.christmas.greetingBanner, true);

    assert.equal(res.data?.ramadan.enabled, false);
    assert.equal(res.data?.ramadan.hangingLanterns, DEFAULT_RAMADAN_MODE_CONFIG.hangingLanterns);
    assert.equal(res.data?.ramadan.goldenSparks, true);
    assert.equal(res.data?.ramadan.logoCrescent, true);
    assert.equal(res.data?.ramadan.greetingBanner, true);

    assert.equal(res.data?.newYear.enabled, false);
    assert.equal(res.data?.newYear.goldConfetti, DEFAULT_NEW_YEAR_MODE_CONFIG.goldConfetti);
    assert.equal(res.data?.newYear.headerSparkle, true);
    assert.equal(res.data?.newYear.logoStarBadge, true);
    assert.equal(res.data?.newYear.greetingBanner, true);
  });

  it("2. normalizes partial/malformed input and enforces mutually exclusive activeMode", () => {
    const christmasResult = normalizeSiteModes({
      christmas: {
        enabled: true,
        snowIntensity: "medium",
        lightsSize: "sm",
        greetingEn: "Happy Holidays from Art Work!",
      },
    });
    assert.equal(christmasResult.activeMode, "christmas");
    assert.equal(christmasResult.christmas.enabled, true);
    assert.equal(christmasResult.christmas.lightsSize, "sm");
    assert.equal(christmasResult.ramadan.enabled, false);
    assert.equal(christmasResult.newYear.enabled, false);
    assert.equal(christmasResult.christmas.snowIntensity, "medium");
    assert.equal(christmasResult.christmas.greetingEn, "Happy Holidays from Art Work!");
    assert.equal(christmasResult.christmas.greetingAr, DEFAULT_SITE_MODES.christmas.greetingAr);

    const ramadanResult = normalizeSiteModes({
      activeMode: "ramadan",
      christmas: { enabled: true },
      ramadan: { enabled: true, greetingEn: "Ramadan Mubarak!" },
      newYear: { enabled: true },
    });
    assert.equal(ramadanResult.activeMode, "ramadan");
    assert.equal(ramadanResult.ramadan.enabled, true);
    assert.equal(ramadanResult.christmas.enabled, false);
    assert.equal(ramadanResult.newYear.enabled, false);
    assert.equal(ramadanResult.ramadan.greetingEn, "Ramadan Mubarak!");

    const newYearResult = normalizeSiteModes({
      activeMode: "new_year",
      newYear: { enabled: true, yearLabel: "2027" },
    });
    assert.equal(newYearResult.activeMode, "new_year");
    assert.equal(newYearResult.newYear.enabled, true);
    assert.equal(newYearResult.christmas.enabled, false);
    assert.equal(newYearResult.ramadan.enabled, false);
    assert.equal(newYearResult.newYear.yearLabel, "2027");

    const malformedResult = normalizeSiteModes("not-an-object");
    assert.equal(malformedResult.activeMode, "none");
    assert.equal(malformedResult.christmas.enabled, false);
    assert.equal(malformedResult.ramadan.enabled, false);
    assert.equal(malformedResult.newYear.enabled, false);
  });

  it("3. persists switching between Christmas, Ramadan, New Year, and Normal Mode with version tracking", async () => {
    const repo = createInMemoryModesRepository();

    const turnOnChristmas = await updateSiteModes(
      {
        activeMode: "christmas",
        christmas: {
          ...DEFAULT_CHRISTMAS_MODE_CONFIG,
          enabled: true,
          snowIntensity: "medium",
          headerSnowCap: true,
          santaBackdrop: true,
          logoSantaHat: true,
        },
        ramadan: { ...DEFAULT_RAMADAN_MODE_CONFIG, enabled: false },
        newYear: { ...DEFAULT_NEW_YEAR_MODE_CONFIG, enabled: false },
      },
      repo,
      "admin@art-work.agency"
    );

    assert.equal(turnOnChristmas.ok, true);
    assert.equal(turnOnChristmas.status, 200);
    assert.equal(turnOnChristmas.data?.modes.activeMode, "christmas");
    assert.equal(turnOnChristmas.data?.modes.christmas.enabled, true);
    assert.equal(turnOnChristmas.data?.version, 2);

    const switchToRamadan = await updateSiteModes(
      {
        activeMode: "ramadan",
        christmas: { ...DEFAULT_CHRISTMAS_MODE_CONFIG, enabled: false },
        ramadan: { ...DEFAULT_RAMADAN_MODE_CONFIG, enabled: true },
        newYear: { ...DEFAULT_NEW_YEAR_MODE_CONFIG, enabled: false },
      },
      repo,
      "admin@art-work.agency"
    );

    assert.equal(switchToRamadan.ok, true);
    assert.equal(switchToRamadan.data?.modes.activeMode, "ramadan");
    assert.equal(switchToRamadan.data?.modes.ramadan.enabled, true);
    assert.equal(switchToRamadan.data?.modes.christmas.enabled, false);
    assert.equal(switchToRamadan.data?.version, 3);

    const switchToNewYear = await updateSiteModes(
      {
        activeMode: "new_year",
        christmas: { ...DEFAULT_CHRISTMAS_MODE_CONFIG, enabled: false },
        ramadan: { ...DEFAULT_RAMADAN_MODE_CONFIG, enabled: false },
        newYear: { ...DEFAULT_NEW_YEAR_MODE_CONFIG, enabled: true, yearLabel: "2027" },
      },
      repo,
      "admin@art-work.agency"
    );

    assert.equal(switchToNewYear.ok, true);
    assert.equal(switchToNewYear.data?.modes.activeMode, "new_year");
    assert.equal(switchToNewYear.data?.modes.newYear.enabled, true);
    assert.equal(switchToNewYear.data?.modes.ramadan.enabled, false);
    assert.equal(switchToNewYear.data?.version, 4);

    const turnOff = await updateSiteModes(
      {
        activeMode: "none",
        christmas: { ...DEFAULT_CHRISTMAS_MODE_CONFIG, enabled: false },
        ramadan: { ...DEFAULT_RAMADAN_MODE_CONFIG, enabled: false },
        newYear: { ...DEFAULT_NEW_YEAR_MODE_CONFIG, enabled: false },
      },
      repo,
      "admin@art-work.agency"
    );

    assert.equal(turnOff.ok, true);
    assert.equal(turnOff.data?.modes.activeMode, "none");
    assert.equal(turnOff.data?.modes.christmas.enabled, false);
    assert.equal(turnOff.data?.modes.ramadan.enabled, false);
    assert.equal(turnOff.data?.modes.newYear.enabled, false);
    assert.equal(turnOff.data?.version, 5);
  });

  it("4. enforces Admin /modes controls, CSRF API route, lazy loading, header accents, and Zero-DOM GC canvases", () => {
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
    const headerSrc = fs.readFileSync(
      path.join(rootDir, "apps/artwork-app/src/components/home/StudioHeader.tsx"),
      "utf8"
    );
    const christmasExpSrc = fs.readFileSync(
      path.join(rootDir, "apps/artwork-app/src/components/modes/ChristmasModeExperience.tsx"),
      "utf8"
    );
    const snowSrc = fs.readFileSync(
      path.join(rootDir, "apps/artwork-app/src/components/modes/ChristmasSnowCanvas.tsx"),
      "utf8"
    );
    const ramadanSparksSrc = fs.readFileSync(
      path.join(rootDir, "apps/artwork-app/src/components/modes/RamadanSparksCanvas.tsx"),
      "utf8"
    );
    const newYearConfettiSrc = fs.readFileSync(
      path.join(rootDir, "apps/artwork-app/src/components/modes/NewYearConfettiCanvas.tsx"),
      "utf8"
    );

    assert.ok(sidebarSrc.includes('href: "/modes"'));
    assert.ok(adminModesPageSrc.includes('role="switch"'));
    assert.ok(adminModesPageSrc.includes('apiFetchWithCsrf("/api/modes"'));
    assert.ok(!adminModesPageSrc.includes("Coming Soon"), "All 3 modes must be live in Admin /modes");
    assert.ok(adminModesApiSrc.includes("verifyAdminSessionFromCookies"));
    assert.ok(adminModesApiSrc.includes("requireWriteAccess: true"));

    assert.ok(hostSrc.includes("next/dynamic"));
    assert.ok(hostSrc.includes("ssr: false"));
    assert.ok(hostSrc.includes("ChristmasModeExperience"));
    assert.ok(hostSrc.includes("RamadanModeExperience"));
    assert.ok(hostSrc.includes("NewYearModeExperience"));

    assert.ok(christmasExpSrc.includes("ChristmasSantaBackdrop"));
    assert.ok(headerSrc.includes("ChristmasSnowCap"));
    assert.ok(headerSrc.includes("RamadanHeaderLanterns"));
    assert.ok(headerSrc.includes("RamadanLogoCrescent"));
    assert.ok(headerSrc.includes("NewYearHeaderSparkle"));
    assert.ok(headerSrc.includes("NewYearLogoBadge"));

    const marqueeSrc = fs.readFileSync(
      path.join(rootDir, "apps/artwork-app/src/components/home/PartnersMarquee.tsx"),
      "utf8"
    );
    assert.ok(marqueeSrc.includes("SeasonalCountdownCard"));
    assert.ok(
      fs.existsSync(
        path.join(rootDir, "apps/artwork-app/src/components/modes/SeasonalCountdownCard.tsx")
      )
    );

    const heroSrc = fs.readFileSync(
      path.join(rootDir, "apps/artwork-app/src/components/home/ManifestoHero.tsx"),
      "utf8"
    );
    assert.ok(heroSrc.includes("/assets/images/hero_mode_christmas.webp"));
    assert.ok(heroSrc.includes("/assets/images/hero_mode_ramadan.webp"));
    assert.ok(heroSrc.includes("/assets/images/hero_mode_new_year.webp"));
    for (const imgFile of [
      "creative_chief_intake.webp",
      "hero_mode_christmas.webp",
      "hero_mode_ramadan.webp",
      "hero_mode_new_year.webp",
    ]) {
      assert.ok(
        fs.existsSync(
          path.join(rootDir, "apps/artwork-app/public/assets/images", imgFile)
        ),
        `Missing Hero asset: ${imgFile}`
      );
    }

    for (const [label, src] of [
      ["ChristmasSnowCanvas", snowSrc],
      ["RamadanSparksCanvas", ramadanSparksSrc],
      ["NewYearConfettiCanvas", newYearConfettiSrc],
    ]) {
      assert.ok(!src.includes("document.createElement"), `${label} must respect Zero-DOM GC`);
      assert.ok(src.includes("prefers-reduced-motion: reduce"), `${label} must honor reduced motion`);
    }
  });
});
