import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  DEFAULT_CHRISTMAS_MODE_CONFIG,
  DEFAULT_RAMADAN_MODE_CONFIG,
  DEFAULT_NEW_YEAR_MODE_CONFIG,
  DEFAULT_SITE_MODES,
  type ChristmasModeConfig,
  type RamadanModeConfig,
  type NewYearModeConfig,
  type SeasonalModeKey,
  type SiteModesContent,
} from "@art-work/types";

export const MODES_SECTION_KEY = "modes" as const;

export const ChristmasModeConfigSchema = z.object({
  enabled: z.boolean().default(false),
  snowfall: z.boolean().default(true),
  headerLights: z.boolean().default(true),
  lightsSize: z.enum(["sm", "md", "lg"]).default("md"),
  headerSnowCap: z.boolean().default(true),
  santaBackdrop: z.boolean().default(true),
  logoSantaHat: z.boolean().default(true),
  greetingBanner: z.boolean().default(true),
  snowIntensity: z.enum(["light", "medium"]).default("light"),
  greetingEn: z.string().trim().min(1).max(200).default(DEFAULT_CHRISTMAS_MODE_CONFIG.greetingEn),
  greetingAr: z.string().trim().min(1).max(200).default(DEFAULT_CHRISTMAS_MODE_CONFIG.greetingAr),
});

export const RamadanModeConfigSchema = z.object({
  enabled: z.boolean().default(false),
  hangingLanterns: z.boolean().default(true),
  goldenSparks: z.boolean().default(true),
  logoCrescent: z.boolean().default(true),
  greetingBanner: z.boolean().default(true),
  greetingEn: z.string().trim().min(1).max(200).default(DEFAULT_RAMADAN_MODE_CONFIG.greetingEn),
  greetingAr: z.string().trim().min(1).max(200).default(DEFAULT_RAMADAN_MODE_CONFIG.greetingAr),
});

export const NewYearModeConfigSchema = z.object({
  enabled: z.boolean().default(false),
  goldConfetti: z.boolean().default(true),
  headerSparkle: z.boolean().default(true),
  logoStarBadge: z.boolean().default(true),
  greetingBanner: z.boolean().default(true),
  yearLabel: z.string().trim().min(2).max(12).default(DEFAULT_NEW_YEAR_MODE_CONFIG.yearLabel),
  greetingEn: z.string().trim().min(1).max(200).default(DEFAULT_NEW_YEAR_MODE_CONFIG.greetingEn),
  greetingAr: z.string().trim().min(1).max(200).default(DEFAULT_NEW_YEAR_MODE_CONFIG.greetingAr),
});

export const SiteModesContentSchema = z.object({
  activeMode: z.enum(["none", "christmas", "ramadan", "new_year"]).default("none"),
  christmas: ChristmasModeConfigSchema.default(DEFAULT_CHRISTMAS_MODE_CONFIG),
  ramadan: RamadanModeConfigSchema.default(DEFAULT_RAMADAN_MODE_CONFIG),
  newYear: NewYearModeConfigSchema.default(DEFAULT_NEW_YEAR_MODE_CONFIG),
  updatedAt: z.string().optional(),
});

export interface ModesRepository {
  getModes(): Promise<SiteModesContent>;
  saveModes(
    payload: SiteModesContent,
    actorEmail?: string
  ): Promise<{ modes: SiteModesContent; version: number; updatedAt: string }>;
}

export interface ModesServiceResult<T> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

function asObj(v: unknown): Record<string, unknown> {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

function readBool(obj: Record<string, unknown>, key: string, fallback: boolean): boolean {
  return typeof obj[key] === "boolean" ? (obj[key] as boolean) : fallback;
}

function readText(obj: Record<string, unknown>, key: string, fallback: string, maxLen = 200): string {
  const val = obj[key];
  return typeof val === "string" && val.trim().length > 0 ? val.trim().slice(0, maxLen) : fallback;
}

/**
 * Safely normalizes any raw database/JSON payload into a valid SiteModesContent object.
 * Guarantees mutually exclusive activeMode across christmas / ramadan / new_year / none.
 */
export function normalizeSiteModes(raw: unknown): SiteModesContent {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      activeMode: "none",
      christmas: { ...DEFAULT_CHRISTMAS_MODE_CONFIG },
      ramadan: { ...DEFAULT_RAMADAN_MODE_CONFIG },
      newYear: { ...DEFAULT_NEW_YEAR_MODE_CONFIG },
    };
  }

  const obj = raw as Record<string, unknown>;
  const rawChristmas = asObj(obj.christmas);
  const rawRamadan = asObj(obj.ramadan);
  const rawNewYear = asObj(obj.newYear);

  const christmasEnabled = readBool(rawChristmas, "enabled", obj.activeMode === "christmas");
  const ramadanEnabled = readBool(rawRamadan, "enabled", obj.activeMode === "ramadan");
  const newYearEnabled = readBool(rawNewYear, "enabled", obj.activeMode === "new_year");

  let activeMode: SeasonalModeKey = "none";
  if (obj.activeMode === "christmas" && christmasEnabled) {
    activeMode = "christmas";
  } else if (obj.activeMode === "ramadan" && ramadanEnabled) {
    activeMode = "ramadan";
  } else if (obj.activeMode === "new_year" && newYearEnabled) {
    activeMode = "new_year";
  } else if (christmasEnabled) {
    activeMode = "christmas";
  } else if (ramadanEnabled) {
    activeMode = "ramadan";
  } else if (newYearEnabled) {
    activeMode = "new_year";
  }

  const christmas: ChristmasModeConfig = {
    enabled: activeMode === "christmas",
    snowfall: readBool(rawChristmas, "snowfall", DEFAULT_CHRISTMAS_MODE_CONFIG.snowfall),
    headerLights: readBool(rawChristmas, "headerLights", DEFAULT_CHRISTMAS_MODE_CONFIG.headerLights),
    lightsSize:
      rawChristmas.lightsSize === "sm" ||
      rawChristmas.lightsSize === "md" ||
      rawChristmas.lightsSize === "lg"
        ? rawChristmas.lightsSize
        : DEFAULT_CHRISTMAS_MODE_CONFIG.lightsSize,
    headerSnowCap: readBool(rawChristmas, "headerSnowCap", DEFAULT_CHRISTMAS_MODE_CONFIG.headerSnowCap),
    santaBackdrop: readBool(rawChristmas, "santaBackdrop", DEFAULT_CHRISTMAS_MODE_CONFIG.santaBackdrop),
    logoSantaHat: readBool(rawChristmas, "logoSantaHat", DEFAULT_CHRISTMAS_MODE_CONFIG.logoSantaHat),
    greetingBanner: readBool(rawChristmas, "greetingBanner", DEFAULT_CHRISTMAS_MODE_CONFIG.greetingBanner),
    snowIntensity:
      rawChristmas.snowIntensity === "medium" || rawChristmas.snowIntensity === "light"
        ? rawChristmas.snowIntensity
        : DEFAULT_CHRISTMAS_MODE_CONFIG.snowIntensity,
    greetingEn: readText(rawChristmas, "greetingEn", DEFAULT_CHRISTMAS_MODE_CONFIG.greetingEn),
    greetingAr: readText(rawChristmas, "greetingAr", DEFAULT_CHRISTMAS_MODE_CONFIG.greetingAr),
  };

  const ramadan: RamadanModeConfig = {
    enabled: activeMode === "ramadan",
    hangingLanterns: readBool(rawRamadan, "hangingLanterns", DEFAULT_RAMADAN_MODE_CONFIG.hangingLanterns),
    goldenSparks: readBool(rawRamadan, "goldenSparks", DEFAULT_RAMADAN_MODE_CONFIG.goldenSparks),
    logoCrescent: readBool(rawRamadan, "logoCrescent", DEFAULT_RAMADAN_MODE_CONFIG.logoCrescent),
    greetingBanner: readBool(rawRamadan, "greetingBanner", DEFAULT_RAMADAN_MODE_CONFIG.greetingBanner),
    greetingEn: readText(rawRamadan, "greetingEn", DEFAULT_RAMADAN_MODE_CONFIG.greetingEn),
    greetingAr: readText(rawRamadan, "greetingAr", DEFAULT_RAMADAN_MODE_CONFIG.greetingAr),
  };

  const newYear: NewYearModeConfig = {
    enabled: activeMode === "new_year",
    goldConfetti: readBool(rawNewYear, "goldConfetti", DEFAULT_NEW_YEAR_MODE_CONFIG.goldConfetti),
    headerSparkle: readBool(rawNewYear, "headerSparkle", DEFAULT_NEW_YEAR_MODE_CONFIG.headerSparkle),
    logoStarBadge: readBool(rawNewYear, "logoStarBadge", DEFAULT_NEW_YEAR_MODE_CONFIG.logoStarBadge),
    greetingBanner: readBool(rawNewYear, "greetingBanner", DEFAULT_NEW_YEAR_MODE_CONFIG.greetingBanner),
    yearLabel: readText(rawNewYear, "yearLabel", DEFAULT_NEW_YEAR_MODE_CONFIG.yearLabel, 12),
    greetingEn: readText(rawNewYear, "greetingEn", DEFAULT_NEW_YEAR_MODE_CONFIG.greetingEn),
    greetingAr: readText(rawNewYear, "greetingAr", DEFAULT_NEW_YEAR_MODE_CONFIG.greetingAr),
  };

  return {
    activeMode,
    christmas,
    ramadan,
    newYear,
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : undefined,
  };
}

export function createInMemoryModesRepository(
  initial: Partial<SiteModesContent> = {}
): ModesRepository {
  let state: SiteModesContent = normalizeSiteModes(initial);
  let version = 1;

  return {
    async getModes(): Promise<SiteModesContent> {
      return normalizeSiteModes(state);
    },
    async saveModes(payload: SiteModesContent) {
      version += 1;
      const updatedAt = new Date().toISOString();
      state = normalizeSiteModes({ ...payload, updatedAt });
      return { modes: state, version, updatedAt };
    },
  };
}

export function createSupabaseModesRepository(supabase: SupabaseClient): ModesRepository {
  return {
    async getModes(): Promise<SiteModesContent> {
      const { data, error } = await supabase
        .from("site_content")
        .select("data, updated_at")
        .eq("section_key", MODES_SECTION_KEY)
        .maybeSingle();

      if (error || !data) {
        return normalizeSiteModes(DEFAULT_SITE_MODES);
      }

      const raw = (data.data ?? {}) as Record<string, unknown>;
      return normalizeSiteModes({
        ...raw,
        updatedAt: (data.updated_at as string | undefined) ?? raw.updatedAt,
      });
    },

    async saveModes(payload: SiteModesContent) {
      const updatedAt = new Date().toISOString();
      const normalized = normalizeSiteModes({ ...payload, updatedAt });

      const { data: existing } = await supabase
        .from("site_content")
        .select("version")
        .eq("section_key", MODES_SECTION_KEY)
        .maybeSingle();

      const nextVersion = ((existing?.version as number | undefined) ?? 0) + 1;

      const { error } = await supabase.from("site_content").upsert(
        {
          section_key: MODES_SECTION_KEY,
          data: normalized,
          status: "published",
          version: nextVersion,
          updated_at: updatedAt,
        },
        { onConflict: "section_key" }
      );

      if (error) {
        throw new Error(error.message || "Failed to persist site modes");
      }

      return { modes: normalized, version: nextVersion, updatedAt };
    },
  };
}

export async function fetchSiteModes(
  repo: ModesRepository
): Promise<ModesServiceResult<SiteModesContent>> {
  try {
    const modes = await repo.getModes();
    return { ok: true, status: 200, data: modes };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      error: `Failed to fetch site modes: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

export async function updateSiteModes(
  rawPayload: unknown,
  repo: ModesRepository,
  actorEmail?: string
): Promise<ModesServiceResult<{ modes: SiteModesContent; version: number; updatedAt: string }>> {
  const normalizedInput = normalizeSiteModes(rawPayload);
  const parsed = SiteModesContentSchema.safeParse(normalizedInput);

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      ok: false,
      status: 422,
      error: issue ? `${issue.path.join(".")}: ${issue.message}` : "Invalid modes configuration",
    };
  }

  try {
    const saved = await repo.saveModes(parsed.data, actorEmail);
    return { ok: true, status: 200, data: saved };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      error: `Failed to update site modes: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}
