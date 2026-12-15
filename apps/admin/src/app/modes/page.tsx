"use client";

import React, { useEffect, useState, useCallback } from "react";
import { AdminHeader } from "@/components/AdminHeader";
import {
  Sparkles,
  Snowflake,
  Lightbulb,
  Gift,
  Check,
  Loader2,
  Save,
  ExternalLink,
  Moon,
  PartyPopper,
  AlertCircle,
  CloudSnow,
  Flame,
  Star,
} from "lucide-react";
import {
  DEFAULT_SITE_MODES,
  type ChristmasLightsSize,
  type ChristmasSnowIntensity,
  type SeasonalModeKey,
  type SiteModesContent,
} from "@art-work/types";
import { apiFetchWithCsrf } from "@/lib/csrf";

const PREVIEW_BULB_COLORS = [
  "#FBBF24",
  "#F43F5E",
  "#3B82F6",
  "#10B981",
  "#FBBF24",
  "#F43F5E",
  "#3B82F6",
  "#10B981",
  "#FBBF24",
  "#F43F5E",
  "#3B82F6",
  "#10B981",
];

function ToggleSwitch({
  checked,
  disabled,
  onChange,
  label,
  size = "md",
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
  label: string;
  size?: "md" | "lg";
}) {
  const isLg = size === "lg";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex shrink-0 items-center rounded-full border transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        isLg ? "h-8 w-16" : "h-6 w-11"
      } ${
        checked
          ? "bg-emerald-500 border-emerald-400"
          : "bg-[#1f1f2e] border-[#33334a]"
      }`}
    >
      <span
        className={`inline-block transform rounded-full bg-white shadow transition-transform duration-200 ${
          isLg ? "h-6 w-6" : "h-4 w-4"
        } ${
          checked
            ? isLg
              ? "translate-x-9"
              : "translate-x-6"
            : "translate-x-1"
        }`}
      />
    </button>
  );
}

const MODE_LABELS: Record<SeasonalModeKey, string> = {
  none: "Normal Studio Mode",
  christmas: "Christmas Mode 🎄",
  ramadan: "Ramadan Mode 🌙",
  new_year: "New Year Mode 🎆",
};

export default function AdminModesPage() {
  const [modes, setModes] = useState<SiteModesContent>(DEFAULT_SITE_MODES);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const showToast = useCallback((type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  }, []);

  useEffect(() => {
    let mounted = true;
    fetch("/api/modes", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : DEFAULT_SITE_MODES))
      .then((data: SiteModesContent) => {
        if (mounted && data && data.christmas) {
          setModes({
            ...DEFAULT_SITE_MODES,
            ...data,
            christmas: { ...DEFAULT_SITE_MODES.christmas, ...data.christmas },
            ramadan: { ...DEFAULT_SITE_MODES.ramadan, ...(data.ramadan || {}) },
            newYear: { ...DEFAULT_SITE_MODES.newYear, ...(data.newYear || {}) },
          });
        }
      })
      .catch(() => {
        // Keep defaults
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const persistModes = useCallback(
    async (nextModes: SiteModesContent, successMsg: string) => {
      setIsSaving(true);
      try {
        const res = await apiFetchWithCsrf("/api/modes", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(nextModes),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast("error", data.error || "Failed to save site mode settings");
          return false;
        }
        if (data.modes) {
          setModes(data.modes);
        } else {
          setModes(nextModes);
        }
        showToast("success", successMsg);
        return true;
      } catch {
        showToast("error", "Network error while saving mode configuration");
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [showToast]
  );

  // Mutually exclusive mode activator (enabling one automatically disables others)
  const handleToggleMasterMode = async (
    target: Exclude<SeasonalModeKey, "none">,
    enabled: boolean
  ) => {
    const nextActive: SeasonalModeKey = enabled ? target : "none";
    const next: SiteModesContent = {
      ...modes,
      activeMode: nextActive,
      christmas: { ...modes.christmas, enabled: nextActive === "christmas" },
      ramadan: { ...modes.ramadan, enabled: nextActive === "ramadan" },
      newYear: { ...modes.newYear, enabled: nextActive === "new_year" },
    };
    setModes(next);
    await persistModes(
      next,
      enabled
        ? `${MODE_LABELS[target]} is now LIVE on the public website!`
        : "Seasonal mode disabled — site restored to Normal Studio Mode."
    );
  };

  const handleToggleChristmasOption = async (
    key:
      | "snowfall"
      | "headerLights"
      | "headerSnowCap"
      | "santaBackdrop"
      | "logoSantaHat"
      | "greetingBanner",
    value: boolean
  ) => {
    const next: SiteModesContent = {
      ...modes,
      christmas: { ...modes.christmas, [key]: value },
    };
    setModes(next);
    await persistModes(next, "Christmas Mode settings updated.");
  };

  const handleSnowIntensity = async (intensity: ChristmasSnowIntensity) => {
    const next: SiteModesContent = {
      ...modes,
      christmas: { ...modes.christmas, snowIntensity: intensity },
    };
    setModes(next);
    await persistModes(next, `Snowfall intensity set to ${intensity}.`);
  };

  const handleLightsSize = async (lightsSize: ChristmasLightsSize) => {
    const next: SiteModesContent = {
      ...modes,
      christmas: { ...modes.christmas, lightsSize },
    };
    setModes(next);
    const label = lightsSize === "sm" ? "Small" : lightsSize === "lg" ? "Large" : "Medium";
    await persistModes(next, `Header lights size set to ${label}.`);
  };

  const handleToggleRamadanOption = async (
    key: "hangingLanterns" | "goldenSparks" | "logoCrescent" | "greetingBanner",
    value: boolean
  ) => {
    const next: SiteModesContent = {
      ...modes,
      ramadan: { ...modes.ramadan, [key]: value },
    };
    setModes(next);
    await persistModes(next, "Ramadan Mode settings updated.");
  };

  const handleToggleNewYearOption = async (
    key: "goldConfetti" | "headerSparkle" | "logoStarBadge" | "greetingBanner",
    value: boolean
  ) => {
    const next: SiteModesContent = {
      ...modes,
      newYear: { ...modes.newYear, [key]: value },
    };
    setModes(next);
    await persistModes(next, "New Year Mode settings updated.");
  };

  const handleSaveText = async (e: React.FormEvent, label: string) => {
    e.preventDefault();
    await persistModes(modes, `${label} saved & published.`);
  };

  const isChristmasActive = modes.activeMode === "christmas" && modes.christmas.enabled;
  const isRamadanActive = modes.activeMode === "ramadan" && modes.ramadan.enabled;
  const isNewYearActive = modes.activeMode === "new_year" && modes.newYear.enabled;
  const hasAnyActive = modes.activeMode !== "none";

  return (
    <div className="min-h-screen flex flex-col">
      <AdminHeader
        title="Site Modes & Seasonal Experiences"
        subtitle="Activate Christmas, Ramadan, or New Year experiences across the public Art Work website with a single toggle."
        action={
          <a
            href="https://www.artwork-adv.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#1b1b28] hover:bg-[#252538] border border-[#2f2f45] text-xs font-semibold text-zinc-200 transition-colors"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        }
      />

      <main className="p-8 max-w-6xl w-full mx-auto space-y-6">
        {/* Toast Notification */}
        {toast && (
          <div
            role="status"
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-xs font-semibold ${
              toast.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-red-500/10 border-red-500/30 text-red-300"
            }`}
          >
            {toast.type === "success" ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        {/* Active Mode Summary Strip */}
        <section className="rounded-2xl border border-[#262638] bg-[#14141e] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center border ${
                hasAnyActive
                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400"
                  : "bg-yellow-400/10 border-yellow-400/25 text-yellow-400"
              }`}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                Current Active Public Mode (Only 1 Mode Active At A Time)
              </div>
              <div className="text-base font-bold text-white flex items-center gap-2 mt-0.5">
                <span>{MODE_LABELS[modes.activeMode]}</span>
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${
                    hasAnyActive
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                      : "bg-zinc-800 text-zinc-400 border-zinc-700"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      hasAnyActive ? "bg-emerald-400 animate-pulse" : "bg-zinc-500"
                    }`}
                  />
                  {hasAnyActive ? "LIVE" : "DEFAULT"}
                </span>
              </div>
            </div>
          </div>

          <div className="text-xs text-zinc-400 font-mono">
            {isSaving ? (
              <span className="inline-flex items-center gap-2 text-yellow-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Syncing to Supabase &amp; Revalidating...
              </span>
            ) : modes.updatedAt ? (
              <span>Last updated: {new Date(modes.updatedAt).toLocaleString()}</span>
            ) : (
              <span>Zero-overhead lazy loading when disabled</span>
            )}
          </div>
        </section>

        {isLoading ? (
          <div className="rounded-2xl border border-[#262638] bg-[#14141e] p-12 flex items-center justify-center gap-3 text-zinc-400 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-yellow-400" />
            <span>Loading site modes configuration...</span>
          </div>
        ) : (
          <div className="space-y-6">
            {/* ==============================================================
                1. CHRISTMAS MODE CARD
               ============================================================== */}
            <section
              className={`rounded-2xl border transition-all overflow-hidden ${
                isChristmasActive
                  ? "border-emerald-500/45 bg-gradient-to-br from-[#141923] via-[#14141e] to-[#1a1319]"
                  : "border-[#262638] bg-[#14141e]"
              }`}
            >
              <div className="p-6 border-b border-[#262638] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-600/25 via-amber-400/20 to-emerald-600/25 border border-amber-400/30 flex items-center justify-center text-2xl shrink-0">
                    🎄
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-white">Christmas Mode</h3>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                        Holiday Edition
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1 max-w-xl">
                      Full winter atmosphere: 60fps snowfall, frosted snow cap over the navbar,
                      gliding Santa &amp; sleigh sky backdrop, twinkling header lights, logo Santa hat,
                      and bilingual greeting ribbon.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-xs font-mono font-bold uppercase ${
                      isChristmasActive ? "text-emerald-400" : "text-zinc-500"
                    }`}
                  >
                    {isChristmasActive ? "ON" : "OFF"}
                  </span>
                  <ToggleSwitch
                    checked={isChristmasActive}
                    disabled={isSaving}
                    onChange={(v) => handleToggleMasterMode("christmas", v)}
                    label="Toggle Christmas Mode"
                    size="lg"
                  />
                </div>
              </div>

              {/* Live Preview Strip */}
              <div className="px-6 py-4 bg-[#0d0d14] border-b border-[#262638]">
                <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-2">
                  Christmas Live Preview
                </div>
                <div className="rounded-xl border border-[#262638] bg-[#13131c] overflow-hidden">
                  <div className="px-4 py-2.5 flex items-center justify-between border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                      <div className="relative w-8 h-8 rounded-lg bg-yellow-400 text-black font-black text-xs flex items-center justify-center">
                        AW
                        {modes.christmas.logoSantaHat && (
                          <span className="absolute -top-2.5 -right-2 text-sm leading-none" aria-hidden="true">
                            🎅
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-bold text-white tracking-wide">ART WORK</span>
                    </div>
                    <div className="text-[10px] font-mono text-zinc-400 flex items-center gap-2">
                      {modes.christmas.santaBackdrop && <span>🛷 Santa Sky</span>}
                      {modes.christmas.headerSnowCap && <span>❄️ Frost Cap</span>}
                    </div>
                  </div>
                  {modes.christmas.headerSnowCap && (
                    <div className="h-1.5 bg-gradient-to-r from-sky-100 via-white to-sky-100 opacity-90" />
                  )}
                  {modes.christmas.headerLights && (
                    <div className="px-4 py-2 flex items-center justify-between bg-gradient-to-r from-[#0a2f1a] via-[#134b28] to-[#0a2f1a] border-y border-emerald-900/70">
                      {PREVIEW_BULB_COLORS.map((color, idx) => (
                        <span
                          key={idx}
                          className={`rounded-full transition-all ${
                            modes.christmas.lightsSize === "sm"
                              ? "w-1.5 h-2"
                              : modes.christmas.lightsSize === "lg"
                                ? "w-3 h-3.5"
                                : "w-2 h-2.5"
                          }`}
                          style={{
                            backgroundColor: color,
                            boxShadow:
                              modes.christmas.lightsSize === "sm"
                                ? `0 0 6px ${color}`
                                : modes.christmas.lightsSize === "lg"
                                  ? `0 0 12px ${color}`
                                  : `0 0 9px ${color}`,
                          }}
                        />
                      ))}
                    </div>
                  )}
                  {modes.christmas.greetingBanner && (
                    <div className="px-4 py-1.5 bg-gradient-to-r from-[#1a1319] via-[#1c1a12] to-[#111d17] text-center text-[11px] font-medium text-amber-200 border-t border-amber-400/20">
                      ✨ {modes.christmas.greetingEn}
                    </div>
                  )}
                </div>
              </div>

              {/* Granular Controls */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <Snowflake className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-sm font-semibold text-white">60fps Snowfall</div>
                        <p className="text-xs text-zinc-400 mt-0.5">Pooled canvas snow particles.</p>
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={modes.christmas.snowfall}
                      disabled={isSaving}
                      onChange={(v) => handleToggleChristmasOption("snowfall", v)}
                      label="Toggle Snowfall"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-zinc-400">Density:</span>
                    {(["light", "medium"] as ChristmasSnowIntensity[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        disabled={isSaving || !modes.christmas.snowfall}
                        onClick={() => handleSnowIntensity(lvl)}
                        className={`px-2 py-0.5 rounded text-[11px] font-mono uppercase border cursor-pointer disabled:opacity-40 ${
                          modes.christmas.snowIntensity === lvl
                            ? "bg-yellow-400 text-black border-yellow-400 font-bold"
                            : "bg-[#181824] text-zinc-300 border-[#2d2d42]"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <CloudSnow className="w-4 h-4 text-sky-200 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-white">Top Snow Frost Cap</div>
                      <p className="text-xs text-zinc-400 mt-0.5">Soft snowdrift along the header edge.</p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={modes.christmas.headerSnowCap}
                    disabled={isSaving}
                    onChange={(v) => handleToggleChristmasOption("headerSnowCap", v)}
                    label="Toggle Header Snow Cap"
                  />
                </div>

                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <span className="text-base leading-none mt-0.5" aria-hidden="true">🛷</span>
                    <div>
                      <div className="text-sm font-semibold text-white">Santa &amp; Sleigh Backdrop</div>
                      <p className="text-xs text-zinc-400 mt-0.5">Gliding Santa sleigh &amp; moon in sky.</p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={modes.christmas.santaBackdrop}
                    disabled={isSaving}
                    onChange={(v) => handleToggleChristmasOption("santaBackdrop", v)}
                    label="Toggle Santa Backdrop"
                  />
                </div>

                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <Lightbulb className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-sm font-semibold text-white">Header Pine Garland &amp; Lights</div>
                        <p className="text-xs text-zinc-400 mt-0.5">Pine branches, pinecones, holly berries &amp; glowing C9 bulbs.</p>
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={modes.christmas.headerLights}
                      disabled={isSaving}
                      onChange={(v) => handleToggleChristmasOption("headerLights", v)}
                      label="Toggle Header Lights"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-zinc-400">Size:</span>
                    {(
                      [
                        { value: "sm", label: "Small" },
                        { value: "md", label: "Medium" },
                        { value: "lg", label: "Large" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={isSaving || !modes.christmas.headerLights}
                        onClick={() => handleLightsSize(opt.value)}
                        className={`px-2 py-0.5 rounded text-[11px] font-mono uppercase border cursor-pointer disabled:opacity-40 transition-colors ${
                          modes.christmas.lightsSize === opt.value
                            ? "bg-yellow-400 text-black border-yellow-400 font-bold"
                            : "bg-[#181824] text-zinc-300 border-[#2d2d42] hover:border-zinc-500"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <span className="text-base leading-none mt-0.5" aria-hidden="true">🎅</span>
                    <div>
                      <div className="text-sm font-semibold text-white">Logo Santa Hat</div>
                      <p className="text-xs text-zinc-400 mt-0.5">Vector Santa hat on navbar logo.</p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={modes.christmas.logoSantaHat}
                    disabled={isSaving}
                    onChange={(v) => handleToggleChristmasOption("logoSantaHat", v)}
                    label="Toggle Logo Santa Hat"
                  />
                </div>

                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <Gift className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-white">Greeting Ribbon</div>
                      <p className="text-xs text-zinc-400 mt-0.5">Dismissible EN/AR holiday pill.</p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={modes.christmas.greetingBanner}
                    disabled={isSaving}
                    onChange={(v) => handleToggleChristmasOption("greetingBanner", v)}
                    label="Toggle Christmas Greeting"
                  />
                </div>
              </div>

              <form
                onSubmit={(e) => handleSaveText(e, "Christmas greeting")}
                className="px-6 pb-6 pt-2 border-t border-[#262638]/70 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                  <div>
                    <label className="block text-xs font-mono uppercase text-zinc-400 mb-1.5">
                      Christmas Greeting (EN)
                    </label>
                    <input
                      type="text"
                      maxLength={200}
                      value={modes.christmas.greetingEn}
                      onChange={(e) =>
                        setModes((prev) => ({
                          ...prev,
                          christmas: { ...prev.christmas, greetingEn: e.target.value },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-[#2a2a3e] focus:border-yellow-400 focus:outline-none text-sm text-white"
                    />
                  </div>
                  <div dir="rtl">
                    <label className="block text-xs font-mono text-zinc-400 mb-1.5">
                      رسالة تهنئة الكريسماس (بالعربية)
                    </label>
                    <input
                      type="text"
                      maxLength={200}
                      value={modes.christmas.greetingAr}
                      onChange={(e) =>
                        setModes((prev) => ({
                          ...prev,
                          christmas: { ...prev.christmas, greetingAr: e.target.value },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-[#2a2a3e] focus:border-yellow-400 focus:outline-none text-sm text-white"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Christmas Copy</span>
                  </button>
                </div>
              </form>
            </section>

            {/* ==============================================================
                2. RAMADAN MODE CARD (FULLY LIVE!)
               ============================================================== */}
            <section
              className={`rounded-2xl border transition-all overflow-hidden ${
                isRamadanActive
                  ? "border-amber-400/50 bg-gradient-to-br from-[#1b1710] via-[#14141e] to-[#17141f]"
                  : "border-[#262638] bg-[#14141e]"
              }`}
            >
              <div className="p-6 border-b border-[#262638] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/35 flex items-center justify-center text-amber-300 shrink-0">
                    <Moon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-white">Ramadan Mode</h3>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-400/15 text-amber-300 border border-amber-400/30">
                        Ramadan Kareem
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1 max-w-xl">
                      Warm golden hanging lanterns (Fanous), ascending golden lantern sparks,
                      crescent moon logo accent, and bilingual Ramadan Kareem greeting ribbon.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-xs font-mono font-bold uppercase ${
                      isRamadanActive ? "text-emerald-400" : "text-zinc-500"
                    }`}
                  >
                    {isRamadanActive ? "ON" : "OFF"}
                  </span>
                  <ToggleSwitch
                    checked={isRamadanActive}
                    disabled={isSaving}
                    onChange={(v) => handleToggleMasterMode("ramadan", v)}
                    label="Toggle Ramadan Mode"
                    size="lg"
                  />
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <Lightbulb className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-white">Hanging Lanterns</div>
                      <p className="text-xs text-zinc-400 mt-0.5">Swaying glowing Fanous on header.</p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={modes.ramadan.hangingLanterns}
                    disabled={isSaving}
                    onChange={(v) => handleToggleRamadanOption("hangingLanterns", v)}
                    label="Toggle Ramadan Lanterns"
                  />
                </div>

                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <Flame className="w-4 h-4 text-amber-300 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-white">Golden Sparks &amp; Moon</div>
                      <p className="text-xs text-zinc-400 mt-0.5">Warm floating light dust &amp; crescent.</p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={modes.ramadan.goldenSparks}
                    disabled={isSaving}
                    onChange={(v) => handleToggleRamadanOption("goldenSparks", v)}
                    label="Toggle Golden Sparks"
                  />
                </div>

                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <Moon className="w-4 h-4 text-yellow-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-white">Logo Crescent</div>
                      <p className="text-xs text-zinc-400 mt-0.5">Golden crescent on Art Work logo.</p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={modes.ramadan.logoCrescent}
                    disabled={isSaving}
                    onChange={(v) => handleToggleRamadanOption("logoCrescent", v)}
                    label="Toggle Logo Crescent"
                  />
                </div>

                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-white">Ramadan Greeting</div>
                      <p className="text-xs text-zinc-400 mt-0.5">Bilingual Ramadan Kareem pill.</p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={modes.ramadan.greetingBanner}
                    disabled={isSaving}
                    onChange={(v) => handleToggleRamadanOption("greetingBanner", v)}
                    label="Toggle Ramadan Greeting"
                  />
                </div>
              </div>

              <form
                onSubmit={(e) => handleSaveText(e, "Ramadan greeting")}
                className="px-6 pb-6 pt-2 border-t border-[#262638]/70 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                  <div>
                    <label className="block text-xs font-mono uppercase text-zinc-400 mb-1.5">
                      Ramadan Greeting (EN)
                    </label>
                    <input
                      type="text"
                      maxLength={200}
                      value={modes.ramadan.greetingEn}
                      onChange={(e) =>
                        setModes((prev) => ({
                          ...prev,
                          ramadan: { ...prev.ramadan, greetingEn: e.target.value },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-[#2a2a3e] focus:border-amber-400 focus:outline-none text-sm text-white"
                    />
                  </div>
                  <div dir="rtl">
                    <label className="block text-xs font-mono text-zinc-400 mb-1.5">
                      رسالة تهنئة رمضان (بالعربية)
                    </label>
                    <input
                      type="text"
                      maxLength={200}
                      value={modes.ramadan.greetingAr}
                      onChange={(e) =>
                        setModes((prev) => ({
                          ...prev,
                          ramadan: { ...prev.ramadan, greetingAr: e.target.value },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-[#2a2a3e] focus:border-amber-400 focus:outline-none text-sm text-white"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Ramadan Copy</span>
                  </button>
                </div>
              </form>
            </section>

            {/* ==============================================================
                3. NEW YEAR MODE CARD (FULLY LIVE!)
               ============================================================== */}
            <section
              className={`rounded-2xl border transition-all overflow-hidden ${
                isNewYearActive
                  ? "border-yellow-400/50 bg-gradient-to-br from-[#191826] via-[#14141e] to-[#1e1a12]"
                  : "border-[#262638] bg-[#14141e]"
              }`}
            >
              <div className="p-6 border-b border-[#262638] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-yellow-400/30 flex items-center justify-center text-yellow-300 shrink-0">
                    <PartyPopper className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-white">New Year Mode</h3>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-yellow-400/15 text-yellow-300 border border-yellow-400/30">
                        Celebration {modes.newYear.yearLabel}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1 max-w-xl">
                      Metallic gold &amp; champagne confetti rain, twinkling star garland on the header,
                      year badge on the Art Work logo, and bilingual New Year celebration ribbon.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-xs font-mono font-bold uppercase ${
                      isNewYearActive ? "text-emerald-400" : "text-zinc-500"
                    }`}
                  >
                    {isNewYearActive ? "ON" : "OFF"}
                  </span>
                  <ToggleSwitch
                    checked={isNewYearActive}
                    disabled={isSaving}
                    onChange={(v) => handleToggleMasterMode("new_year", v)}
                    label="Toggle New Year Mode"
                    size="lg"
                  />
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <PartyPopper className="w-4 h-4 text-yellow-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-white">Gold Confetti</div>
                      <p className="text-xs text-zinc-400 mt-0.5">60fps metallic celebration rain.</p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={modes.newYear.goldConfetti}
                    disabled={isSaving}
                    onChange={(v) => handleToggleNewYearOption("goldConfetti", v)}
                    label="Toggle Gold Confetti"
                  />
                </div>

                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <Star className="w-4 h-4 text-amber-300 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-white">Header Star Garland</div>
                      <p className="text-xs text-zinc-400 mt-0.5">Golden twinkling stars along header.</p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={modes.newYear.headerSparkle}
                    disabled={isSaving}
                    onChange={(v) => handleToggleNewYearOption("headerSparkle", v)}
                    label="Toggle Header Star Garland"
                  />
                </div>

                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-yellow-300 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-white">Logo Year Badge</div>
                      <p className="text-xs text-zinc-400 mt-0.5">Golden ✨ {modes.newYear.yearLabel} pill on logo.</p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={modes.newYear.logoStarBadge}
                    disabled={isSaving}
                    onChange={(v) => handleToggleNewYearOption("logoStarBadge", v)}
                    label="Toggle Logo Year Badge"
                  />
                </div>

                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <Gift className="w-4 h-4 text-indigo-300 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-white">New Year Ribbon</div>
                      <p className="text-xs text-zinc-400 mt-0.5">Bilingual Happy New Year pill.</p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={modes.newYear.greetingBanner}
                    disabled={isSaving}
                    onChange={(v) => handleToggleNewYearOption("greetingBanner", v)}
                    label="Toggle New Year Greeting"
                  />
                </div>
              </div>

              <form
                onSubmit={(e) => handleSaveText(e, "New Year copy")}
                className="px-6 pb-6 pt-2 border-t border-[#262638]/70 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-mono uppercase text-zinc-400 mb-1.5">
                      Year Badge
                    </label>
                    <input
                      type="text"
                      maxLength={12}
                      value={modes.newYear.yearLabel}
                      onChange={(e) =>
                        setModes((prev) => ({
                          ...prev,
                          newYear: { ...prev.newYear, yearLabel: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2.5 rounded-lg bg-[#0d0d14] border border-[#2a2a3e] focus:border-yellow-400 focus:outline-none text-sm font-mono text-white text-center"
                    />
                  </div>
                  <div className="md:col-span-5">
                    <label className="block text-xs font-mono uppercase text-zinc-400 mb-1.5">
                      New Year Greeting (EN)
                    </label>
                    <input
                      type="text"
                      maxLength={200}
                      value={modes.newYear.greetingEn}
                      onChange={(e) =>
                        setModes((prev) => ({
                          ...prev,
                          newYear: { ...prev.newYear, greetingEn: e.target.value },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-[#2a2a3e] focus:border-yellow-400 focus:outline-none text-sm text-white"
                    />
                  </div>
                  <div className="md:col-span-5" dir="rtl">
                    <label className="block text-xs font-mono text-zinc-400 mb-1.5">
                      رسالة تهنئة العام الجديد (بالعربية)
                    </label>
                    <input
                      type="text"
                      maxLength={200}
                      value={modes.newYear.greetingAr}
                      onChange={(e) =>
                        setModes((prev) => ({
                          ...prev,
                          newYear: { ...prev.newYear, greetingAr: e.target.value },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d0d14] border border-[#2a2a3e] focus:border-yellow-400 focus:outline-none text-sm text-white"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save New Year Copy</span>
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
