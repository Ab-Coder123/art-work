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
} from "lucide-react";
import {
  DEFAULT_SITE_MODES,
  type ChristmasSnowIntensity,
  type SiteModesContent,
} from "@art-work/types";
import { apiFetchWithCsrf } from "@/lib/csrf";

const PREVIEW_BULB_COLORS = [
  "#dcb858",
  "#E11D48",
  "#10B981",
  "#dcb858",
  "#E11D48",
  "#10B981",
  "#dcb858",
  "#E11D48",
  "#10B981",
  "#dcb858",
  "#E11D48",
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
          setModes(data);
        }
      })
      .catch(() => {
        // Keep clean defaults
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

  const handleToggleChristmasMain = async (enabled: boolean) => {
    const next: SiteModesContent = {
      ...modes,
      activeMode: enabled ? "christmas" : "none",
      christmas: {
        ...modes.christmas,
        enabled,
      },
    };
    setModes(next);
    await persistModes(
      next,
      enabled
        ? "Christmas Mode is now LIVE on the public website!"
        : "Christmas Mode disabled — site restored to Normal Mode."
    );
  };

  const handleToggleSubOption = async (
    key: "snowfall" | "headerLights" | "logoSantaHat" | "greetingBanner",
    value: boolean
  ) => {
    const next: SiteModesContent = {
      ...modes,
      christmas: {
        ...modes.christmas,
        [key]: value,
      },
    };
    setModes(next);
    await persistModes(next, "Christmas visual settings updated.");
  };

  const handleSnowIntensity = async (intensity: ChristmasSnowIntensity) => {
    const next: SiteModesContent = {
      ...modes,
      christmas: {
        ...modes.christmas,
        snowIntensity: intensity,
      },
    };
    setModes(next);
    await persistModes(next, `Snowfall intensity set to ${intensity}.`);
  };

  const handleSaveGreetings = async (e: React.FormEvent) => {
    e.preventDefault();
    await persistModes(modes, "Holiday greeting messages saved & published.");
  };

  const isChristmasActive = modes.christmas.enabled;

  return (
    <div className="min-h-screen flex flex-col">
      <AdminHeader
        title="Site Modes & Seasonal Experiences"
        subtitle="Activate or deactivate live visual themes across the public Art Work website with a single toggle."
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
        {/* Toast Banner */}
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
                isChristmasActive
                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400"
                  : "bg-yellow-400/10 border-yellow-400/25 text-yellow-400"
              }`}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                Current Active Public Mode
              </div>
              <div className="text-base font-bold text-white flex items-center gap-2 mt-0.5">
                <span>{isChristmasActive ? "Christmas Mode" : "Normal Studio Mode"}</span>
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${
                    isChristmasActive
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                      : "bg-zinc-800 text-zinc-400 border-zinc-700"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isChristmasActive ? "bg-emerald-400 animate-pulse" : "bg-zinc-500"
                    }`}
                  />
                  {isChristmasActive ? "LIVE" : "DEFAULT"}
                </span>
              </div>
            </div>
          </div>

          <div className="text-xs text-zinc-400 font-mono">
            {isSaving ? (
              <span className="inline-flex items-center gap-2 text-yellow-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Syncing to Supabase & Revalidating...
              </span>
            ) : modes.updatedAt ? (
              <span>
                Last updated: {new Date(modes.updatedAt).toLocaleString()}
              </span>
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
          <>
            {/* Primary Active Card: Christmas Mode */}
            <section
              className={`rounded-2xl border transition-all overflow-hidden ${
                isChristmasActive
                  ? "border-emerald-500/40 bg-gradient-to-br from-[#141923] via-[#14141e] to-[#1a1319]"
                  : "border-[#262638] bg-[#14141e]"
              }`}
            >
              {/* Card Header with Master Toggle */}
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
                      Adds subtle 60fps canvas snowfall, warm gold/crimson/emerald header fairy lights,
                      a playful Santa hat accent on the Art Work navbar logo, and a dismissible bilingual
                      holiday greeting bar.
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
                    onChange={handleToggleChristmasMain}
                    label="Toggle Christmas Mode"
                    size="lg"
                  />
                </div>
              </div>

              {/* Live Mini Preview Strip */}
              <div className="px-6 py-4 bg-[#0d0d14] border-b border-[#262638]">
                <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-2">
                  Live Header & Greeting Preview
                </div>
                <div className="rounded-xl border border-[#262638] bg-[#13131c] overflow-hidden">
                  {/* Mock Navbar */}
                  <div className="px-4 py-2.5 flex items-center justify-between border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                      <div className="relative w-8 h-8 rounded-lg bg-yellow-400 text-black font-black text-xs flex items-center justify-center">
                        AW
                        {isChristmasActive && modes.christmas.logoSantaHat && (
                          <span
                            className="absolute -top-2.5 -right-2 text-sm leading-none select-none"
                            aria-hidden="true"
                          >
                            🎅
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-bold text-white tracking-wide">
                        ART WORK
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-400">
                      <span>HOME</span>
                      <span>WHY US</span>
                      <span>GALLERY</span>
                    </div>
                  </div>

                  {/* Mock Fairy Lights */}
                  {isChristmasActive && modes.christmas.headerLights && (
                    <div className="px-4 py-1.5 flex items-center justify-between bg-[#0e0e16]">
                      {PREVIEW_BULB_COLORS.map((color, idx) => (
                        <span
                          key={idx}
                          className="w-2 h-2 rounded-full"
                          style={{
                            backgroundColor: color,
                            boxShadow: `0 0 8px ${color}`,
                          }}
                        />
                      ))}
                    </div>
                  )}

                  {/* Mock Greeting Bar */}
                  {isChristmasActive && modes.christmas.greetingBanner && (
                    <div className="px-4 py-1.5 bg-gradient-to-r from-[#1a1319] via-[#1c1a12] to-[#111d17] text-center text-[11px] font-medium text-amber-200 border-t border-amber-400/20">
                      ✨ {modes.christmas.greetingEn}
                    </div>
                  )}

                  {!isChristmasActive && (
                    <div className="px-4 py-2 text-center text-[11px] font-mono text-zinc-500">
                      Christmas Mode is currently OFF — normal clean Art Work interface active.
                    </div>
                  )}
                </div>
              </div>

              {/* Granular Visual Controls */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Sub-toggle 1: Snowfall */}
                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <Snowflake className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-sm font-semibold text-white">
                          60fps Canvas Snowfall
                        </div>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          Gentle pooled snow particles that adapt to Light &amp; Dark themes.
                        </p>
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={modes.christmas.snowfall}
                      disabled={isSaving}
                      onChange={(v) => handleToggleSubOption("snowfall", v)}
                      label="Toggle Snowfall"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[11px] font-mono text-zinc-400">Intensity:</span>
                    {(["light", "medium"] as ChristmasSnowIntensity[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        disabled={isSaving || !modes.christmas.snowfall}
                        onClick={() => handleSnowIntensity(lvl)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-mono uppercase border transition-colors cursor-pointer disabled:opacity-40 ${
                          modes.christmas.snowIntensity === lvl
                            ? "bg-yellow-400 text-black border-yellow-400 font-bold"
                            : "bg-[#181824] text-zinc-300 border-[#2d2d42] hover:border-zinc-500"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sub-toggle 2: Header Lights */}
                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Lightbulb className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-white">
                        Header Fairy Lights
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Warm gold, crimson, and pine-green twinkling lights draped cleanly under the navbar.
                      </p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={modes.christmas.headerLights}
                    disabled={isSaving}
                    onChange={(v) => handleToggleSubOption("headerLights", v)}
                    label="Toggle Header Lights"
                  />
                </div>

                {/* Sub-toggle 3: Logo Santa Hat */}
                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="text-base leading-none mt-0.5" aria-hidden="true">
                      🎅
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-white">
                        Logo Santa Hat Accent
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Crisp vector Santa hat perched on the corner of the Art Work navbar logo.
                      </p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={modes.christmas.logoSantaHat}
                    disabled={isSaving}
                    onChange={(v) => handleToggleSubOption("logoSantaHat", v)}
                    label="Toggle Logo Santa Hat"
                  />
                </div>

                {/* Sub-toggle 4: Greeting Banner */}
                <div className="rounded-xl border border-[#262638] bg-[#101018] p-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Gift className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-white">
                        Holiday Greeting Ribbon
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Dismissible bilingual festive message ribbon displayed cleanly beneath the header.
                      </p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={modes.christmas.greetingBanner}
                    disabled={isSaving}
                    onChange={(v) => handleToggleSubOption("greetingBanner", v)}
                    label="Toggle Greeting Banner"
                  />
                </div>
              </div>

              {/* Bilingual Greeting Text Customization */}
              <form
                onSubmit={handleSaveGreetings}
                className="px-6 pb-6 pt-2 border-t border-[#262638]/70 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                  <div>
                    <label className="block text-xs font-mono uppercase text-zinc-400 mb-1.5">
                      Greeting Message (English)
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
                      placeholder="Season's Greetings from Art Work!"
                    />
                  </div>
                  <div dir="rtl">
                    <label className="block text-xs font-mono text-zinc-400 mb-1.5">
                      رسالة التهنئة (بالعربية)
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
                      placeholder="أطيب التمنيات بموسم أعياد سعيد من Art Work!"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isSaving ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    <span>Save Greeting Text</span>
                  </button>
                </div>
              </form>
            </section>

            {/* Future Seasonal Modes (Extensible Architecture) */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#262638]/70 bg-[#14141e]/60 p-5 flex items-center justify-between opacity-70">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-300">
                    <Moon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">Ramadan Mode</div>
                    <p className="text-xs text-zinc-400">
                      Warm lantern glow, crescent accents &amp; Ramadan Kareem greeting.
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700 shrink-0">
                  Coming Soon
                </span>
              </div>

              <div className="rounded-2xl border border-[#262638]/70 bg-[#14141e]/60 p-5 flex items-center justify-between opacity-70">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-indigo-400/10 border border-indigo-400/20 flex items-center justify-center text-indigo-300">
                    <PartyPopper className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">New Year Mode</div>
                    <p className="text-xs text-zinc-400">
                      Gold confetti bursts &amp; celebratory New Year ribbon.
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700 shrink-0">
                  Coming Soon
                </span>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
