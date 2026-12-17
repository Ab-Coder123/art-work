"use client";

import React, { useMemo, useState } from "react";
import { Copy, Check, Link2, Radio, Save, Loader2, Plus } from "lucide-react";
import type { TrackingPixelsConfig } from "@art-work/types";

interface UtmAndPixelsPanelProps {
  pixels: TrackingPixelsConfig;
  isSavingPixels: boolean;
  onSavePixels: (next: TrackingPixelsConfig) => Promise<void>;
  onCreateCampaignFromUtm: (utmCampaign: string) => void;
}

const SITE_BASE = "https://www.artwork-adv.com";

export function UtmAndPixelsPanel({
  pixels,
  isSavingPixels,
  onSavePixels,
  onCreateCampaignFromUtm,
}: UtmAndPixelsPanelProps) {
  // UTM Builder state
  const [destination, setDestination] = useState("/gallery?category=booths");
  const [utmSource, setUtmSource] = useState("facebook");
  const [utmMedium, setUtmMedium] = useState("paid_social");
  const [utmCampaign, setUtmCampaign] = useState("booths_lead_gen");
  const [utmContent, setUtmContent] = useState("reel_v1");
  const [copied, setCopied] = useState(false);

  // Pixels Form state
  const [pixelForm, setPixelForm] = useState<TrackingPixelsConfig>(pixels);

  React.useEffect(() => {
    setPixelForm(pixels);
  }, [pixels]);

  const generatedUrl = useMemo(() => {
    const url = new URL(destination, SITE_BASE);
    if (utmSource.trim()) url.searchParams.set("utm_source", utmSource.trim().toLowerCase());
    if (utmMedium.trim()) url.searchParams.set("utm_medium", utmMedium.trim().toLowerCase());
    if (utmCampaign.trim()) {
      url.searchParams.set(
        "utm_campaign",
        utmCampaign.trim().replace(/\s+/g, "_").toLowerCase()
      );
    }
    if (utmContent.trim()) {
      url.searchParams.set("utm_content", utmContent.trim().replace(/\s+/g, "_").toLowerCase());
    }
    return url.toString();
  }, [destination, utmSource, utmMedium, utmCampaign, utmContent]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const applyPlatformPreset = (preset: "meta" | "instagram" | "google" | "tiktok" | "linkedin") => {
    if (preset === "meta") {
      setUtmSource("facebook");
      setUtmMedium("paid_social");
    } else if (preset === "instagram") {
      setUtmSource("instagram");
      setUtmMedium("paid_social");
    } else if (preset === "google") {
      setUtmSource("google");
      setUtmMedium("cpc");
    } else if (preset === "tiktok") {
      setUtmSource("tiktok");
      setUtmMedium("paid_social");
    } else {
      setUtmSource("linkedin");
      setUtmMedium("paid_social");
    }
  };

  const handlePixelsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSavePixels(pixelForm);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 1. 1-Click Media Buyer UTM Link Builder */}
      <section className="rounded-2xl border border-[#262638] bg-[#14141e] p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Link2 className="w-4 h-4 text-yellow-400" />
              <span>Media Buyer UTM Link Builder</span>
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Build tracked ad URLs for Meta, Google, TikTok &amp; LinkedIn. Every visit, WhatsApp click &amp; Brief submission is attributed automatically.
            </p>
          </div>
        </div>

        {/* Platform Quick Presets */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "meta", label: "Meta / FB" },
              { id: "instagram", label: "Instagram" },
              { id: "google", label: "Google Ads" },
              { id: "tiktok", label: "TikTok" },
              { id: "linkedin", label: "LinkedIn" },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPlatformPreset(p.id)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-[#1c1c2a] hover:bg-yellow-400 hover:text-black text-zinc-200 border border-[#2d2d42] transition-colors cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
              Landing Page Destination
            </label>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-xs font-mono text-white focus:border-yellow-400 focus:outline-none"
            >
              <option value="/">Homepage (/)</option>
              <option value="/gallery?category=booths">Gallery — Booths (/gallery?category=booths)</option>
              <option value="/gallery?category=conferences">
                Gallery — Events &amp; Conferences (/gallery?category=conferences)
              </option>
              <option value="/gallery?category=branding">
                Gallery — Giveaways &amp; Branding (/gallery?category=branding)
              </option>
              <option value="/gallery">Gallery — All Projects (/gallery)</option>
              <option value="/why-us">Why Us (/why-us)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                utm_source
              </label>
              <input
                type="text"
                value={utmSource}
                onChange={(e) => setUtmSource(e.target.value)}
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-xs font-mono text-white focus:border-yellow-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                utm_medium
              </label>
              <input
                type="text"
                value={utmMedium}
                onChange={(e) => setUtmMedium(e.target.value)}
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-xs font-mono text-white focus:border-yellow-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                utm_campaign
              </label>
              <input
                type="text"
                value={utmCampaign}
                onChange={(e) => setUtmCampaign(e.target.value)}
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-xs font-mono text-yellow-300 focus:border-yellow-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                utm_content (Creative / Ad)
              </label>
              <input
                type="text"
                value={utmContent}
                onChange={(e) => setUtmContent(e.target.value)}
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-xs font-mono text-white focus:border-yellow-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Live Output URL Box */}
        <div className="rounded-xl border border-yellow-400/30 bg-[#0d0d14] p-3.5 space-y-2.5">
          <div className="text-[10px] font-mono uppercase text-yellow-400">
            Ready-to-Paste Ad URL
          </div>
          <div className="text-xs font-mono text-zinc-200 break-all leading-relaxed select-all">
            {generatedUrl}
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black font-bold text-xs cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Copied!" : "Copy Ad Link"}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onCreateCampaignFromUtm(
                  utmCampaign.trim().replace(/\s+/g, "_").toLowerCase()
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1c1c2a] hover:bg-[#262638] text-zinc-200 border border-[#2d2d42] font-semibold text-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-yellow-400" />
              <span>Track in Campaigns</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Zero-Code Ad Tracking Pixels Manager */}
      <section className="rounded-2xl border border-[#262638] bg-[#14141e] p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-400" />
              <span>Ad Pixels &amp; Conversion Tags</span>
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Paste your IDs once—scripts auto-inject into <code className="text-zinc-200">artwork-adv.com</code> and auto-fire <code className="text-emerald-300">PageView</code>, <code className="text-emerald-300">Lead</code> (Brief), &amp; <code className="text-emerald-300">Contact</code> (WhatsApp).
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-mono text-zinc-300 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={pixelForm.enabled}
              onChange={(e) => setPixelForm((p) => ({ ...p, enabled: e.target.checked }))}
              className="accent-yellow-400 w-4 h-4"
            />
            <span>Active</span>
          </label>
        </div>

        <form onSubmit={handlePixelsSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Meta Pixel ID (FB / IG)
              </label>
              <input
                type="text"
                value={pixelForm.metaPixelId}
                onChange={(e) => setPixelForm((p) => ({ ...p, metaPixelId: e.target.value }))}
                placeholder="e.g. 123456789012345"
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-xs font-mono text-white focus:border-yellow-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Google Analytics 4 (GA4)
              </label>
              <input
                type="text"
                value={pixelForm.ga4MeasurementId}
                onChange={(e) =>
                  setPixelForm((p) => ({ ...p, ga4MeasurementId: e.target.value }))
                }
                placeholder="e.g. G-XXXXXXXXXX"
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-xs font-mono text-white focus:border-yellow-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Google Tag Manager (GTM)
              </label>
              <input
                type="text"
                value={pixelForm.gtmContainerId}
                onChange={(e) => setPixelForm((p) => ({ ...p, gtmContainerId: e.target.value }))}
                placeholder="e.g. GTM-XXXXXXX"
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-xs font-mono text-white focus:border-yellow-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                TikTok Pixel ID
              </label>
              <input
                type="text"
                value={pixelForm.tiktokPixelId}
                onChange={(e) => setPixelForm((p) => ({ ...p, tiktokPixelId: e.target.value }))}
                placeholder="e.g. CXXXXXXXXXXXXXXX"
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-xs font-mono text-white focus:border-yellow-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
              LinkedIn Insight Tag Partner ID
            </label>
            <input
              type="text"
              value={pixelForm.linkedinPartnerId}
              onChange={(e) => setPixelForm((p) => ({ ...p, linkedinPartnerId: e.target.value }))}
              placeholder="e.g. 5123456"
              className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-xs font-mono text-white focus:border-yellow-400 focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <span className="text-[11px] font-mono text-zinc-500">
              {pixelForm.updatedAt
                ? `Synced: ${new Date(pixelForm.updatedAt).toLocaleString()}`
                : "Leave blank to disable any tag"}
            </span>
            <button
              type="submit"
              disabled={isSavingPixels}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs uppercase cursor-pointer disabled:opacity-50"
            >
              {isSavingPixels ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>Save &amp; Publish Pixels</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
