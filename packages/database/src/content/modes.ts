import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  DEFAULT_CHRISTMAS_MODE_CONFIG,
  DEFAULT_SITE_MODES,
  type ChristmasModeConfig,
  type SeasonalModeKey,
  type SiteModesContent,
} from "@art-work/types";

export const MODES_SECTION_KEY = "modes" as const;

export const ChristmasModeConfigSchema = z.object({
  enabled: z.boolean().default(false),
  snowfall: z.boolean().default(true),
  headerLights: z.boolean().default(true),
  logoSantaHat: z.boolean().default(true),
  greetingBanner: z.boolean().default(true),
  snowIntensity: z.enum(["light", "medium"]).default("light"),
  greetingEn: z.string().trim().min(1).max(200).default(DEFAULT_CHRISTMAS_MODE_CONFIG.greetingEn),
  greetingAr: z.string().trim().min(1).max(200).default(DEFAULT_CHRISTMAS_MODE_CONFIG.greetingAr),
});

export const SiteModesContentSchema = z.object({
  activeMode: z.enum(["none", "christmas"]).default("none"),
  christmas: ChristmasModeConfigSchema.default(DEFAULT_CHRISTMAS_MODE_CONFIG),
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

/**
 * Safely normalizes any raw database/JSON payload into a valid SiteModesContent object.
 * Keeps `activeMode` synchronized with `christmas.enabled`.
 */
export function normalizeSiteModes(raw: unknown): SiteModesContent {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ...DEFAULT_SITE_MODES,
      christmas: { ...DEFAULT_CHRISTMAS_MODE_CONFIG },
    };
  }

  const obj = raw as Record<string, unknown>;
  const rawChristmas =
    obj.christmas && typeof obj.christmas === "object" && !Array.isArray(obj.christmas)
      ? (obj.christmas as Record<string, unknown>)
      : {};

  const parsedChristmas: ChristmasModeConfig = {
    enabled:
      typeof rawChristmas.enabled === "boolean"
        ? rawChristmas.enabled
        : obj.activeMode === "christmas",
    snowfall:
      typeof rawChristmas.snowfall === "boolean"
        ? rawChristmas.snowfall
        : DEFAULT_CHRISTMAS_MODE_CONFIG.snowfall,
    headerLights:
      typeof rawChristmas.headerLights === "boolean"
        ? rawChristmas.headerLights
        : DEFAULT_CHRISTMAS_MODE_CONFIG.headerLights,
    logoSantaHat:
      typeof rawChristmas.logoSantaHat === "boolean"
        ? rawChristmas.logoSantaHat
        : DEFAULT_CHRISTMAS_MODE_CONFIG.logoSantaHat,
    greetingBanner:
      typeof rawChristmas.greetingBanner === "boolean"
        ? rawChristmas.greetingBanner
        : DEFAULT_CHRISTMAS_MODE_CONFIG.greetingBanner,
    snowIntensity:
      rawChristmas.snowIntensity === "medium" || rawChristmas.snowIntensity === "light"
        ? rawChristmas.snowIntensity
        : DEFAULT_CHRISTMAS_MODE_CONFIG.snowIntensity,
    greetingEn:
      typeof rawChristmas.greetingEn === "string" && rawChristmas.greetingEn.trim().length > 0
        ? rawChristmas.greetingEn.trim().slice(0, 200)
        : DEFAULT_CHRISTMAS_MODE_CONFIG.greetingEn,
    greetingAr:
      typeof rawChristmas.greetingAr === "string" && rawChristmas.greetingAr.trim().length > 0
        ? rawChristmas.greetingAr.trim().slice(0, 200)
        : DEFAULT_CHRISTMAS_MODE_CONFIG.greetingAr,
  };

  const activeMode: SeasonalModeKey = parsedChristmas.enabled ? "christmas" : "none";

  return {
    activeMode,
    christmas: parsedChristmas,
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : undefined,
  };
}

/**
 * In-memory Modes repository for deterministic unit tests and offline fallback.
 */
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

/**
 * Supabase repository backed by the existing `public.site_content` table (`section_key = 'modes'`).
 * Inherits RLS policies (public read published, admin write) and Postgres audit triggers automatically.
 */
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
