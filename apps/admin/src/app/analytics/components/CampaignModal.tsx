"use client";

import React, { useState, useEffect } from "react";
import { X, Loader2, Save } from "lucide-react";
import type {
  MediaCampaignRecord,
  MediaCampaignStatus,
  MediaPlatform,
} from "@art-work/types";

export interface CampaignFormValues {
  name: string;
  platform: MediaPlatform;
  utmCampaign: string;
  landingPath: string;
  status: MediaCampaignStatus;
  currency: string;
  budget: string;
  spent: string;
  impressions: string;
  clicks: string;
  targetLeads: string;
  notes: string;
}

const DEFAULT_FORM: CampaignFormValues = {
  name: "",
  platform: "meta",
  utmCampaign: "",
  landingPath: "/gallery?category=booths",
  status: "active",
  currency: "EGP",
  budget: "10000",
  spent: "0",
  impressions: "0",
  clicks: "0",
  targetLeads: "25",
  notes: "",
};

interface CampaignModalProps {
  open: boolean;
  editing: MediaCampaignRecord | null;
  prefillUtm?: string;
  isSaving: boolean;
  onClose: () => void;
  onSave: (values: CampaignFormValues, editingId?: string) => Promise<void>;
}

export function CampaignModal({
  open,
  editing,
  prefillUtm,
  isSaving,
  onClose,
  onSave,
}: CampaignModalProps) {
  const [form, setForm] = useState<CampaignFormValues>(DEFAULT_FORM);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        name: editing.name,
        platform: editing.platform,
        utmCampaign: editing.utmCampaign,
        landingPath: editing.landingPath,
        status: editing.status,
        currency: editing.currency || "EGP",
        budget: String(editing.budget),
        spent: String(editing.spent),
        impressions: String(editing.impressions),
        clicks: String(editing.clicks),
        targetLeads: String(editing.targetLeads),
        notes: editing.notes || "",
      });
    } else {
      setForm({
        ...DEFAULT_FORM,
        name: prefillUtm ? prefillUtm.replace(/[_-]+/g, " ") : "",
        utmCampaign: prefillUtm || "",
      });
    }
  }, [open, editing, prefillUtm]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(form, editing?.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-[#2b2b3d] bg-[#14141e] text-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#262638] flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">
              {editing ? "Edit Media Buying Campaign" : "New Media Buying Campaign"}
            </h3>
            <p className="text-xs text-zinc-400">
              Matches live site traffic &amp; WhatsApp/Brief leads automatically by{" "}
              <code className="text-yellow-400">utm_campaign</code>.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#1c1c2a] hover:bg-[#28283c] text-zinc-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Campaign Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Pharma Booths Lead Gen Q4"
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-sm text-white focus:border-yellow-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                UTM Campaign Key *
              </label>
              <input
                type="text"
                required
                value={form.utmCampaign}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    utmCampaign: e.target.value.replace(/\s+/g, "_").toLowerCase(),
                  }))
                }
                placeholder="pharma_booths_q4"
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-sm font-mono text-yellow-300 focus:border-yellow-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Ad Platform
              </label>
              <select
                value={form.platform}
                onChange={(e) =>
                  setForm((p) => ({ ...p, platform: e.target.value as MediaPlatform }))
                }
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-sm text-white focus:border-yellow-400 focus:outline-none"
              >
                <option value="meta">Meta (FB / IG)</option>
                <option value="google">Google Ads</option>
                <option value="tiktok">TikTok Ads</option>
                <option value="linkedin">LinkedIn Ads</option>
                <option value="snapchat">Snapchat Ads</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, status: e.target.value as MediaCampaignStatus }))
                }
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-sm text-white focus:border-yellow-400 focus:outline-none"
              >
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Currency
              </label>
              <select
                value={form.currency}
                onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-sm text-white focus:border-yellow-400 focus:outline-none"
              >
                <option value="EGP">EGP</option>
                <option value="USD">USD</option>
                <option value="SAR">SAR</option>
                <option value="AED">AED</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
              Target Landing Page
            </label>
            <select
              value={form.landingPath}
              onChange={(e) => setForm((p) => ({ ...p, landingPath: e.target.value }))}
              className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-sm font-mono text-zinc-200 focus:border-yellow-400 focus:outline-none"
            >
              <option value="/">/ (Homepage)</option>
              <option value="/gallery?category=booths">/gallery?category=booths (Booths)</option>
              <option value="/gallery?category=conferences">
                /gallery?category=conferences (Events)
              </option>
              <option value="/gallery?category=branding">
                /gallery?category=branding (Giveaways &amp; Branding)
              </option>
              <option value="/gallery">/gallery (Full Portfolio)</option>
              <option value="/why-us">/why-us (Why Art Work)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Budget ({form.currency})
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.budget}
                onChange={(e) => setForm((p) => ({ ...p, budget: e.target.value }))}
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-2.5 py-2 text-sm text-white focus:border-yellow-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Spent ({form.currency})
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.spent}
                onChange={(e) => setForm((p) => ({ ...p, spent: e.target.value }))}
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-2.5 py-2 text-sm text-white focus:border-yellow-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Ad Clicks
              </label>
              <input
                type="number"
                min="0"
                value={form.clicks}
                onChange={(e) => setForm((p) => ({ ...p, clicks: e.target.value }))}
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-2.5 py-2 text-sm text-white focus:border-yellow-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Impressions
              </label>
              <input
                type="number"
                min="0"
                value={form.impressions}
                onChange={(e) => setForm((p) => ({ ...p, impressions: e.target.value }))}
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-2.5 py-2 text-sm text-white focus:border-yellow-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Target Leads
              </label>
              <input
                type="number"
                min="0"
                value={form.targetLeads}
                onChange={(e) => setForm((p) => ({ ...p, targetLeads: e.target.value }))}
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-2.5 py-2 text-sm text-white focus:border-yellow-400 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Media Buyer Notes
              </label>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                placeholder="Audience: Pharma Brand Managers Cairo, Reel v2..."
                className="w-full rounded-lg border border-[#2a2a3e] bg-[#0e0e14] px-3 py-2 text-sm text-white focus:border-yellow-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#262638] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#1c1c2a] hover:bg-[#262638] text-xs font-semibold text-zinc-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-black uppercase cursor-pointer disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{editing ? "Update Campaign" : "Create Campaign"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
