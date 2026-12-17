"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AdminHeader } from "@/components/AdminHeader";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  Globe,
  Loader2,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Server,
  ShieldAlert,
  Target,
  Trash2,
  TrendingUp,
  Users,
  Radio,
  Eye,
} from "lucide-react";
import type {
  AnalyticsDashboardSummary,
  AnalyticsRangeKey,
  MediaCampaignRecord,
  TrackingPixelsConfig,
} from "@art-work/types";
import { apiFetchWithCsrf } from "@/lib/csrf";
import { CampaignModal, type CampaignFormValues } from "./components/CampaignModal";
import { UtmAndPixelsPanel } from "./components/UtmAndPixelsPanel";

interface InfrastructureProbe {
  database: { ok: boolean; latencyMs: number };
  publicSite: {
    url: string;
    ok: boolean;
    status: number;
    latencyMs: number;
    server?: string;
    edgeRegion?: string;
    cacheState?: string;
  };
  mediaHost: {
    url: string;
    ok: boolean;
    status: number;
    latencyMs: number;
    server?: string;
  };
  runtime?: {
    nodeVersion: string;
    heapUsedMb: number;
    rssMb: number;
    uptimeSec: number;
    region: string;
    mediaProvider: string;
  };
  checkedAt: string;
}

type AnalyticsApiResponse = AnalyticsDashboardSummary & {
  infrastructure?: InfrastructureProbe | null;
};

type ActiveTab = "media_buying" | "visitors" | "toolkit" | "errors";

const PLATFORM_BADGE: Record<string, string> = {
  meta: "bg-blue-500/20 text-blue-300 border-blue-500/35",
  google: "bg-emerald-500/20 text-emerald-300 border-emerald-500/35",
  tiktok: "bg-pink-500/20 text-pink-300 border-pink-500/35",
  linkedin: "bg-sky-500/20 text-sky-300 border-sky-500/35",
  snapchat: "bg-yellow-500/20 text-yellow-300 border-yellow-500/35",
  other: "bg-zinc-700/40 text-zinc-300 border-zinc-600/40",
};

const CHANNEL_COLOR: Record<string, string> = {
  meta_ads: "bg-blue-500",
  google_ads: "bg-emerald-500",
  tiktok_ads: "bg-pink-500",
  linkedin_ads: "bg-sky-500",
  snapchat_ads: "bg-yellow-400",
  social_organic: "bg-purple-400",
  organic_search: "bg-teal-400",
  referral: "bg-amber-400",
  direct: "bg-zinc-400",
};

function fmtNum(n: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(n));
}

function fmtMoney(n: number, currency = "EGP"): string {
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(n)} ${currency}`;
}

export default function AnalyticsPage() {
  const [range, setRange] = useState<AnalyticsRangeKey>("all");
  const [activeTab, setActiveTab] = useState<ActiveTab>("media_buying");
  const [data, setData] = useState<AnalyticsApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Campaign Modal state
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<MediaCampaignRecord | null>(null);
  const [prefillUtm, setPrefillUtm] = useState<string | undefined>(undefined);
  const [isSavingCampaign, setIsSavingCampaign] = useState(false);
  const [isSavingPixels, setIsSavingPixels] = useState(false);

  // IP Visitors filter state
  const [ipSearch, setIpSearch] = useState("");
  const [ipFilter, setIpFilter] = useState<
    "all" | "converted" | "returning" | "suspicious" | "bots"
  >("all");

  // Error filter state
  const [errorFilter, setErrorFilter] = useState<"all" | "unresolved" | "critical">("unresolved");
  const [expandedErrorId, setExpandedErrorId] = useState<number | null>(null);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4000);
  };

  const fetchData = useCallback(
    async (selectedRange: AnalyticsRangeKey, silent = false) => {
      if (silent) setIsRefreshing(true);
      else setIsLoading(true);
      try {
        const res = await fetch(`/api/analytics?range=${selectedRange}&health=1`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as AnalyticsApiResponse;
        setData(json);
      } catch (err: unknown) {
        showToast(
          "error",
          err instanceof Error ? err.message : "Failed to load analytics data"
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    void fetchData(range);
  }, [range, fetchData]);

  const handleSaveCampaign = async (values: CampaignFormValues, editingId?: string) => {
    setIsSavingCampaign(true);
    try {
      const payload = {
        name: values.name,
        platform: values.platform,
        utmCampaign: values.utmCampaign,
        landingPath: values.landingPath,
        status: values.status,
        currency: values.currency,
        budget: Number(values.budget || 0),
        spent: Number(values.spent || 0),
        impressions: Number(values.impressions || 0),
        clicks: Number(values.clicks || 0),
        targetLeads: Number(values.targetLeads || 0),
        notes: values.notes,
      };

      const res = await apiFetchWithCsrf(
        editingId ? `/api/analytics/campaigns/${editingId}` : "/api/analytics/campaigns",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to save campaign");
      }

      setCampaignModalOpen(false);
      setEditingCampaign(null);
      setPrefillUtm(undefined);
      showToast("success", editingId ? "Campaign updated!" : "Campaign added to Media Buying Hub!");
      await fetchData(range, true);
    } catch (err: unknown) {
      showToast("error", err instanceof Error ? err.message : "Save failed");
    } finally {
      setIsSavingCampaign(false);
    }
  };

  const handleDeleteCampaign = async (id: string, name: string) => {
    if (!window.confirm(`Delete campaign "${name}"?`)) return;
    try {
      const res = await apiFetchWithCsrf(`/api/analytics/campaigns/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      showToast("success", `Deleted "${name}".`);
      await fetchData(range, true);
    } catch {
      showToast("error", "Could not delete campaign.");
    }
  };

  const handleSavePixels = async (nextPixels: TrackingPixelsConfig) => {
    setIsSavingPixels(true);
    try {
      const res = await apiFetchWithCsrf("/api/analytics/pixels", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextPixels),
      });
      if (!res.ok) throw new Error("Failed to save tracking pixels");
      showToast("success", "Tracking Pixels saved & live on artwork-adv.com!");
      await fetchData(range, true);
    } catch (err: unknown) {
      showToast("error", err instanceof Error ? err.message : "Failed to save pixels");
    } finally {
      setIsSavingPixels(false);
    }
  };

  const handleToggleResolveError = async (id: number, nextResolved: boolean) => {
    try {
      const res = await apiFetchWithCsrf(`/api/analytics/errors/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resolved: nextResolved }),
      });
      if (!res.ok) throw new Error("Failed to update error status");
      showToast("success", nextResolved ? "Marked error as resolved." : "Reopened error.");
      await fetchData(range, true);
    } catch {
      showToast("error", "Could not update error log.");
    }
  };

  const handleExportCsv = () => {
    if (!data) return;
    const rows: string[] = [
      "Type,Name/IP,Channel/Platform,Visits/Clicks,Unique_IPs,Conversions,Spend,CPL,CVR_Pct",
    ];
    for (const c of data.campaigns) {
      rows.push(
        `Campaign,"${c.name.replace(/"/g, '""')}",${c.platform},${c.landedVisits},${c.uniqueIps},${c.totalConversions},${c.spent},${c.cpl},${c.cvrPct}%`
      );
    }
    for (const ip of data.topIps) {
      rows.push(
        `IP_Visitor,"${ip.visitorIp}",${ip.channel},${ip.pageViews},1,${ip.conversions},0,0,${ip.pageViews > 0 ? ((ip.conversions / ip.pageViews) * 100).toFixed(1) : 0}%`
      );
    }
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `artwork-analytics-${range}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredIps = useMemo(() => {
    if (!data) return [];
    const q = ipSearch.trim().toLowerCase();
    return data.topIps.filter((row) => {
      if (ipFilter === "converted" && row.conversions === 0) return false;
      if (ipFilter === "returning" && !row.isReturning) return false;
      if (ipFilter === "suspicious" && !row.isSuspicious) return false;
      if (!q) return true;
      return (
        row.visitorIp.toLowerCase().includes(q) ||
        row.country.toLowerCase().includes(q) ||
        row.city.toLowerCase().includes(q) ||
        (row.utmCampaign || "").toLowerCase().includes(q) ||
        row.channel.toLowerCase().includes(q)
      );
    });
  }, [data, ipSearch, ipFilter]);

  const filteredErrors = useMemo(() => {
    if (!data) return [];
    return data.recentErrors.filter((err) => {
      if (errorFilter === "unresolved") return !err.resolved;
      if (errorFilter === "critical") return err.severity === "critical" && !err.resolved;
      return true;
    });
  }, [data, errorFilter]);

  const maxTrendViews = useMemo(() => {
    if (!data || data.dailyTrend.length === 0) return 1;
    return Math.max(1, ...data.dailyTrend.map((d) => d.pageViews));
  }, [data]);

  return (
    <div className="min-h-screen bg-[#0e0e14] text-white">
      <AdminHeader
        title="Analytics, IP Traffic & Media Buying"
        subtitle="Unique IP visitors, ad campaign attribution (CPL/CVR/UTM), pixels & server health monitoring"
      />

      <main className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Toast notification */}
        {toast && (
          <div
            className={`px-4 py-3 rounded-xl border text-xs font-medium flex items-center justify-between ${
              toast.type === "success"
                ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-200"
                : "bg-rose-500/15 border-rose-500/35 text-rose-200"
            }`}
          >
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs opacity-70 hover:opacity-100 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Top Control Bar: Date Range, Refresh, Add Campaign, Export */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#14141e] border border-[#262638]">
            {(
              [
                { key: "24h", label: "24h" },
                { key: "7d", label: "7d" },
                { key: "30d", label: "30d" },
                { key: "90d", label: "90d" },
                { key: "all", label: "All Time" },
              ] as const
            ).map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => setRange(r.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
                  range === r.key
                    ? "bg-yellow-400 text-black"
                    : "text-zinc-400 hover:text-white hover:bg-[#1d1d2b]"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingCampaign(null);
                setPrefillUtm(undefined);
                setCampaignModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-black text-xs uppercase cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Campaign</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!data}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#14141e] hover:bg-[#1e1e2e] border border-[#262638] text-zinc-200 text-xs font-semibold cursor-pointer disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5 text-yellow-400" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => void fetchData(range, true)}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#14141e] hover:bg-[#1e1e2e] border border-[#262638] text-zinc-200 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isRefreshing ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {isLoading || !data ? (
          <div className="rounded-2xl border border-[#262638] bg-[#14141e] p-16 flex items-center justify-center gap-3 text-zinc-400 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-yellow-400" />
            <span>Loading IP visitor analytics, media buying &amp; server telemetry...</span>
          </div>
        ) : (
          <>
            {/* Executive KPI Strip */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Unique Visitors by IP */}
              <div className="rounded-2xl border border-[#262638] bg-[#14141e] p-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Unique Visitors (IP)</span>
                  <Users className="w-4 h-4 text-yellow-400" />
                </div>
                <div className="text-2xl font-black text-white">
                  {fmtNum(data.kpis.uniqueVisitorsByIp)}
                </div>
                <div className="text-[11px] font-mono text-zinc-400 flex items-center justify-between">
                  <span>Returning: {fmtNum(data.kpis.returningVisitorsByIp)}</span>
                  <span className="text-zinc-500">Bots: {fmtNum(data.kpis.botHits)}</span>
                </div>
              </div>

              {/* Page Views & Paid Share */}
              <div className="rounded-2xl border border-[#262638] bg-[#14141e] p-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Page Views</span>
                  <Eye className="w-4 h-4 text-sky-400" />
                </div>
                <div className="text-2xl font-black text-white">
                  {fmtNum(data.kpis.totalPageViews)}
                </div>
                <div className="text-[11px] font-mono text-sky-300">
                  Paid Traffic: {data.kpis.paidTrafficSharePct}% ({fmtNum(data.kpis.paidVisits)})
                </div>
              </div>

              {/* Conversions & CVR */}
              <div className="rounded-2xl border border-emerald-500/25 bg-[#14141e] p-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Leads &amp; Conversions</span>
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-emerald-400">
                    {fmtNum(data.kpis.totalConversions)}
                  </span>
                  <span className="text-xs font-mono text-emerald-300">
                    {data.kpis.conversionRatePct}% CVR
                  </span>
                </div>
                <div className="text-[11px] font-mono text-zinc-400">
                  WA: {data.kpis.whatsappClicks} • Briefs: {data.kpis.briefSubmissions}
                </div>
              </div>

              {/* Ad Spend & Blended CPL */}
              <div className="rounded-2xl border border-yellow-400/25 bg-[#14141e] p-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Ad Spend &amp; CPL</span>
                  <Target className="w-4 h-4 text-yellow-400" />
                </div>
                <div className="text-xl font-black text-yellow-400 truncate">
                  {fmtMoney(data.kpis.totalAdSpend)}
                </div>
                <div className="text-[11px] font-mono text-zinc-400">
                  Blended CPL:{" "}
                  <span className="text-white font-bold">
                    {data.kpis.blendedCpl > 0 ? fmtMoney(data.kpis.blendedCpl) : "—"}
                  </span>
                </div>
              </div>

              {/* Server Errors & Uptime */}
              <div
                className={`rounded-2xl border p-4 space-y-1.5 ${
                  data.kpis.unresolvedErrors > 0
                    ? "border-rose-500/40 bg-rose-950/20"
                    : "border-[#262638] bg-[#14141e]"
                }`}
              >
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Server Errors</span>
                  <Server
                    className={`w-4 h-4 ${
                      data.kpis.unresolvedErrors > 0 ? "text-rose-400" : "text-emerald-400"
                    }`}
                  />
                </div>
                <div className="flex items-baseline gap-2">
                  <span
                    className={`text-2xl font-black ${
                      data.kpis.unresolvedErrors > 0 ? "text-rose-400" : "text-emerald-400"
                    }`}
                  >
                    {data.kpis.unresolvedErrors}
                  </span>
                  <span className="text-[11px] font-mono text-zinc-400">
                    unresolved ({data.kpis.errorRatePct}%)
                  </span>
                </div>
                <div className="text-[11px] font-mono text-zinc-400">
                  Critical: {data.kpis.criticalErrors} • DB:{" "}
                  {data.infrastructure?.database.latencyMs ?? "—"}ms
                </div>
              </div>
            </section>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-[#262638] pb-3">
              {(
                [
                  {
                    id: "media_buying",
                    label: "Media Buying & Campaigns",
                    icon: TrendingUp,
                    badge: `${data.campaigns.length}`,
                  },
                  {
                    id: "visitors",
                    label: "IP Visitors & Locations",
                    icon: Globe,
                    badge: `${data.kpis.uniqueVisitorsByIp} IPs`,
                  },
                  {
                    id: "toolkit",
                    label: "UTM Builder & Ad Pixels",
                    icon: Radio,
                    badge: data.pixels.metaPixelId || data.pixels.ga4MeasurementId ? "Active" : "Setup",
                  },
                  {
                    id: "errors",
                    label: "Server Errors & Health",
                    icon: ShieldAlert,
                    badge: `${data.kpis.unresolvedErrors}`,
                    alert: data.kpis.unresolvedErrors > 0,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                      isActive
                        ? "bg-yellow-400 text-black border-yellow-400"
                        : "bg-[#14141e] text-zinc-300 border-[#262638] hover:border-zinc-500 hover:text-white"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                        isActive
                          ? "bg-black/20 text-black"
                          : "alert" in tab && tab.alert
                            ? "bg-rose-500/25 text-rose-300"
                            : "bg-[#222234] text-zinc-300"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* ================================================================
                TAB 1: MEDIA BUYING & ATTRIBUTION HUB
               ================================================================ */}
            {activeTab === "media_buying" && (
              <div className="space-y-6">
                {/* Daily Traffic & Conversion Bar Chart */}
                <section className="rounded-2xl border border-[#262638] bg-[#14141e] p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-yellow-400" />
                        <span>Traffic, Unique IPs &amp; Conversions Trend ({range})</span>
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Yellow = Page Views • Emerald = Conversions (WhatsApp &amp; Briefs)
                      </p>
                    </div>
                  </div>
                  {data.dailyTrend.length === 0 ? (
                    <div className="py-10 text-center text-xs font-mono text-zinc-500">
                      No visits recorded in this range yet. Visit artwork-adv.com to see live IP &amp; UTM data flow in immediately!
                    </div>
                  ) : (
                    <div className="h-44 flex items-end gap-1.5 overflow-x-auto pb-2">
                      {data.dailyTrend.map((point) => {
                        const heightPct = Math.max(
                          6,
                          Math.round((point.pageViews / maxTrendViews) * 100)
                        );
                        return (
                          <div
                            key={point.date}
                            className="flex-1 min-w-[28px] flex flex-col items-center justify-end h-full group"
                            title={`${point.date}: ${point.pageViews} views, ${point.uniqueIps} unique IPs, ${point.conversions} leads, ${point.errors} errors`}
                          >
                            <div className="text-[9px] font-mono text-zinc-400 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              {point.pageViews}
                            </div>
                            <div className="w-full max-w-[34px] flex flex-col justify-end h-32 bg-[#1c1c2a] rounded-t-md overflow-hidden relative">
                              <div
                                className="w-full bg-yellow-400/85 group-hover:bg-yellow-300 transition-all"
                                style={{ height: `${heightPct}%` }}
                              />
                              {point.conversions > 0 && (
                                <div
                                  className="w-full bg-emerald-400 absolute bottom-0 left-0"
                                  style={{
                                    height: `${Math.min(
                                      100,
                                      Math.max(10, (point.conversions / maxTrendViews) * 100 * 3)
                                    )}%`,
                                  }}
                                />
                              )}
                            </div>
                            <div className="text-[9px] font-mono text-zinc-500 mt-1.5 truncate max-w-full">
                              {range === "24h" ? point.date.slice(11, 16) : point.date.slice(5)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Channel Attribution + Gallery Category Demand */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <section className="lg:col-span-2 rounded-2xl border border-[#262638] bg-[#14141e] p-5">
                    <h3 className="text-sm font-bold text-white mb-1">
                      Paid &amp; Organic Channel Attribution
                    </h3>
                    <p className="text-xs text-zinc-400 mb-4">
                      Auto-detected via <code className="text-zinc-300">fbclid</code>,{" "}
                      <code className="text-zinc-300">gclid</code>,{" "}
                      <code className="text-zinc-300">ttclid</code>,{" "}
                      <code className="text-zinc-300">utm_source</code> &amp; referrer.
                    </p>
                    {data.channels.length === 0 ? (
                      <p className="text-xs text-zinc-500 py-6 text-center font-mono">
                        Waiting for incoming traffic...
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="text-[10px] font-mono uppercase text-zinc-400 border-b border-[#262638]">
                            <tr>
                              <th className="py-2 pr-3">Channel</th>
                              <th className="py-2 px-2 text-right">Visits</th>
                              <th className="py-2 px-2 text-right">Unique IPs</th>
                              <th className="py-2 px-2 text-right">WA Clicks</th>
                              <th className="py-2 px-2 text-right">Briefs</th>
                              <th className="py-2 pl-2 text-right">CVR %</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#202030]">
                            {data.channels.map((ch) => (
                              <tr key={ch.channel} className="hover:bg-[#1a1a28]">
                                <td className="py-2.5 pr-3">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`w-2 h-2 rounded-full ${
                                        CHANNEL_COLOR[ch.channel] || "bg-zinc-400"
                                      }`}
                                    />
                                    <span className="font-semibold text-white">{ch.label}</span>
                                    <span className="text-[10px] font-mono text-zinc-500">
                                      {ch.sharePct}%
                                    </span>
                                  </div>
                                </td>
                                <td className="py-2.5 px-2 text-right font-mono">{fmtNum(ch.visits)}</td>
                                <td className="py-2.5 px-2 text-right font-mono text-zinc-300">
                                  {fmtNum(ch.uniqueIps)}
                                </td>
                                <td className="py-2.5 px-2 text-right font-mono text-emerald-300">
                                  {fmtNum(ch.whatsappClicks)}
                                </td>
                                <td className="py-2.5 px-2 text-right font-mono text-yellow-300">
                                  {fmtNum(ch.briefSubmits)}
                                </td>
                                <td className="py-2.5 pl-2 text-right font-mono font-bold text-white">
                                  {ch.cvrPct}%
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>

                  {/* Service Category Demand */}
                  <section className="rounded-2xl border border-[#262638] bg-[#14141e] p-5">
                    <h3 className="text-sm font-bold text-white mb-1">
                      Gallery Category Interest
                    </h3>
                    <p className="text-xs text-zinc-400 mb-4">
                      Which services (Booths / Events / Giveaways) attract the most buyer clicks.
                    </p>
                    {data.topCategories.length === 0 ? (
                      <p className="text-xs text-zinc-500 py-6 text-center font-mono">
                        No category clicks recorded yet.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {data.topCategories.map((cat) => {
                          const maxClicks = Math.max(1, data.topCategories[0]?.clicks || 1);
                          const pct = Math.round((cat.clicks / maxClicks) * 100);
                          return (
                            <div key={cat.category} className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-bold uppercase text-white">
                                  {cat.category}
                                </span>
                                <span className="font-mono text-zinc-400">
                                  {cat.clicks} clicks • {cat.uniqueIps} IPs
                                </span>
                              </div>
                              <div className="h-2 rounded-full bg-[#1f1f2e] overflow-hidden">
                                <div
                                  className="h-full bg-yellow-400 rounded-full"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                </div>

                {/* Active Media Buying Campaigns Table */}
                <section className="rounded-2xl border border-[#262638] bg-[#14141e] overflow-hidden">
                  <div className="p-5 border-b border-[#262638] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        Tracked Media Buying Campaigns (Spend, LPV Rate &amp; CPL)
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Automatically correlates ad spend with real landed visitors, WhatsApp clicks &amp; Brief submissions.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCampaign(null);
                        setPrefillUtm(undefined);
                        setCampaignModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black font-black text-xs uppercase cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>New Campaign</span>
                    </button>
                  </div>

                  {data.campaigns.length === 0 ? (
                    <div className="p-10 text-center space-y-2">
                      <p className="text-sm font-semibold text-zinc-300">
                        No ad campaigns tracked yet
                      </p>
                      <p className="text-xs text-zinc-500 max-w-md mx-auto">
                        Add your Meta, Google, TikTok, or LinkedIn campaign with its{" "}
                        <code className="text-yellow-400">utm_campaign</code> key to automatically track real CPL, LPV rate, and leads.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[10px] font-mono uppercase text-zinc-400 bg-[#101018] border-b border-[#262638]">
                          <tr>
                            <th className="py-3 px-4">Campaign / UTM</th>
                            <th className="py-3 px-3">Platform</th>
                            <th className="py-3 px-3 text-right">Spent / Budget</th>
                            <th className="py-3 px-3 text-right">Clicks / CTR</th>
                            <th className="py-3 px-3 text-right">Landed / LPV%</th>
                            <th className="py-3 px-3 text-right">Leads (WA/Brief)</th>
                            <th className="py-3 px-3 text-right">CPL / CVR</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#202030]">
                          {data.campaigns.map((c) => (
                            <tr key={c.id} className="hover:bg-[#191926]">
                              <td className="py-3 px-4">
                                <div className="font-bold text-white flex items-center gap-2">
                                  <span>{c.name}</span>
                                  <span
                                    className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded ${
                                      c.status === "active"
                                        ? "bg-emerald-500/20 text-emerald-300"
                                        : c.status === "paused"
                                          ? "bg-amber-500/20 text-amber-300"
                                          : "bg-zinc-700 text-zinc-300"
                                    }`}
                                  >
                                    {c.status}
                                  </span>
                                </div>
                                <div className="text-[11px] font-mono text-yellow-300/90 mt-0.5">
                                  utm_campaign={c.utmCampaign}
                                </div>
                              </td>
                              <td className="py-3 px-3">
                                <span
                                  className={`inline-block text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                                    PLATFORM_BADGE[c.platform] || PLATFORM_BADGE.other
                                  }`}
                                >
                                  {c.platform}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-right font-mono">
                                <div className="text-white font-bold">
                                  {fmtMoney(c.spent, c.currency)}
                                </div>
                                <div className="text-[10px] text-zinc-500">
                                  of {fmtMoney(c.budget, c.currency)}
                                </div>
                              </td>
                              <td className="py-3 px-3 text-right font-mono">
                                <div className="text-zinc-200">{fmtNum(c.clicks)}</div>
                                <div className="text-[10px] text-zinc-500">
                                  CTR {c.ctrPct}% • CPC {c.cpc}
                                </div>
                              </td>
                              <td className="py-3 px-3 text-right font-mono">
                                <div className="text-sky-300 font-bold">
                                  {fmtNum(c.landedVisits)} ({c.uniqueIps} IPs)
                                </div>
                                <div className="text-[10px] text-zinc-500">
                                  LPV {c.lpvRatePct}%
                                </div>
                              </td>
                              <td className="py-3 px-3 text-right font-mono">
                                <div className="text-emerald-400 font-bold">
                                  {c.totalConversions}
                                </div>
                                <div className="text-[10px] text-zinc-500">
                                  {c.whatsappClicks} WA / {c.briefSubmits} Brief
                                </div>
                              </td>
                              <td className="py-3 px-3 text-right font-mono">
                                <div className="text-yellow-300 font-bold">
                                  {c.cpl > 0 ? fmtMoney(c.cpl, c.currency) : "—"}
                                </div>
                                <div className="text-[10px] text-zinc-500">CVR {c.cvrPct}%</div>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingCampaign(c);
                                      setCampaignModalOpen(true);
                                    }}
                                    className="p-1.5 rounded-lg bg-[#1d1d2d] hover:bg-yellow-400 hover:text-black text-zinc-300 cursor-pointer"
                                    title="Edit Campaign"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteCampaign(c.id, c.name)}
                                    className="p-1.5 rounded-lg bg-[#1d1d2d] hover:bg-rose-500 hover:text-white text-zinc-400 cursor-pointer"
                                    title="Delete Campaign"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Auto-detected Untracked UTMs */}
                  {data.untrackedUtmCampaigns.length > 0 && (
                    <div className="p-4 bg-[#101018] border-t border-[#262638] space-y-2">
                      <div className="text-[11px] font-mono uppercase text-amber-300">
                        Auto-Detected Live UTM Campaigns (Not Yet Budget-Tracked)
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {data.untrackedUtmCampaigns.map((u) => (
                          <div
                            key={u.utmCampaign}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs"
                          >
                            <span className="font-mono text-amber-200 font-bold">
                              {u.utmCampaign}
                            </span>
                            <span className="text-[11px] text-zinc-300">
                              {u.visits} visits • {u.conversions} leads
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCampaign(null);
                                setPrefillUtm(u.utmCampaign);
                                setCampaignModalOpen(true);
                              }}
                              className="px-2 py-0.5 rounded bg-yellow-400 text-black font-bold text-[10px] cursor-pointer"
                            >
                              + Track Spend
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                {/* Live Server & Historical Business Data (Inquiries + Portfolio + Media Storage) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Historical Leads from Supabase Inquiries */}
                  <section className="rounded-2xl border border-[#262638] bg-[#14141e] p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          All-Time Client Leads (From Server DB)
                        </h3>
                        <p className="text-xs text-zinc-400">
                          Real brief submissions stored in <code className="text-zinc-300">public.inquiries</code>
                        </p>
                      </div>
                      <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {data.historicalLeads.totalAllTime} Total
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center font-mono">
                      <div className="rounded-xl bg-[#101018] border border-[#242436] p-2.5">
                        <div className="text-lg font-black text-amber-300">
                          {data.historicalLeads.pending}
                        </div>
                        <div className="text-[10px] text-zinc-400 uppercase">Pending</div>
                      </div>
                      <div className="rounded-xl bg-[#101018] border border-[#242436] p-2.5">
                        <div className="text-lg font-black text-sky-300">
                          {data.historicalLeads.contacted}
                        </div>
                        <div className="text-[10px] text-zinc-400 uppercase">Contacted</div>
                      </div>
                      <div className="rounded-xl bg-[#101018] border border-[#242436] p-2.5">
                        <div className="text-lg font-black text-emerald-300">
                          {data.historicalLeads.resolved}
                        </div>
                        <div className="text-[10px] text-zinc-400 uppercase">Resolved</div>
                      </div>
                    </div>

                    {data.historicalLeads.recent.length > 0 && (
                      <div className="space-y-2 pt-1">
                        <div className="text-[10px] font-mono uppercase text-zinc-500">
                          Recent Leads by Service
                        </div>
                        {data.historicalLeads.recent.slice(0, 5).map((lead) => (
                          <div
                            key={lead.id}
                            className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-[#101018] border border-[#202030]"
                          >
                            <div className="min-w-0">
                              <span className="font-bold text-white">{lead.fullName}</span>
                              <span className="text-zinc-400"> • {lead.serviceType}</span>
                            </div>
                            <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                              {new Date(lead.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* Live Portfolio & Storage Distribution (Namecheap vs Supabase) */}
                  <section className="rounded-2xl border border-[#262638] bg-[#14141e] p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          Live Portfolio &amp; Media Storage Telemetry
                        </h3>
                        <p className="text-xs text-zinc-400">
                          Synced directly from Supabase projects &amp; partner companies
                        </p>
                      </div>
                      <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-yellow-400/15 text-yellow-300 border border-yellow-400/30">
                        {data.portfolioInventory.totalProjects} Projects • {data.portfolioInventory.totalCompanies} Partners
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs">
                      {data.portfolioInventory.byCategory.map((cat) => (
                        <div
                          key={cat.category}
                          className="rounded-xl bg-[#101018] border border-[#242436] p-2.5 flex items-center justify-between"
                        >
                          <span className="uppercase text-zinc-300 text-[11px]">{cat.category}</span>
                          <span className="font-black text-yellow-400">{cat.count}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-1 space-y-2">
                      <div className="text-[10px] font-mono uppercase text-zinc-500">
                        Media Hosting Distribution
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center font-mono">
                        <div className="rounded-lg bg-[#101018] border border-emerald-500/25 p-2">
                          <div className="text-sm font-black text-emerald-400">
                            {data.portfolioInventory.storageBreakdown.namecheapMediaUrls}
                          </div>
                          <div className="text-[9px] text-zinc-400">Namecheap</div>
                        </div>
                        <div className="rounded-lg bg-[#101018] border border-[#242436] p-2">
                          <div className="text-sm font-black text-sky-300">
                            {data.portfolioInventory.storageBreakdown.supabaseStorageUrls}
                          </div>
                          <div className="text-[9px] text-zinc-400">Supabase</div>
                        </div>
                        <div className="rounded-lg bg-[#101018] border border-[#242436] p-2">
                          <div className="text-sm font-black text-rose-400">
                            {data.portfolioInventory.storageBreakdown.youtubeUrls}
                          </div>
                          <div className="text-[9px] text-zinc-400">YouTube</div>
                        </div>
                        <div className="rounded-lg bg-[#101018] border border-[#242436] p-2">
                          <div className="text-sm font-black text-blue-400">
                            {data.portfolioInventory.storageBreakdown.facebookUrls}
                          </div>
                          <div className="text-[9px] text-zinc-400">Facebook</div>
                        </div>
                        <div className="rounded-lg bg-[#101018] border border-[#242436] p-2">
                          <div className="text-sm font-black text-amber-300">
                            {data.portfolioInventory.storageBreakdown.pdfCount}
                          </div>
                          <div className="text-[9px] text-zinc-400">PDFs</div>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            )}

            {/* ================================================================
                TAB 2: IP VISITORS & TRAFFIC INTELLIGENCE
               ================================================================ */}
            {activeTab === "visitors" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Top Pages */}
                  <section className="rounded-2xl border border-[#262638] bg-[#14141e] p-5">
                    <h3 className="text-sm font-bold text-white mb-3">Top Landing Pages</h3>
                    <div className="space-y-2.5 text-xs">
                      {data.topPages.length === 0 ? (
                        <p className="text-zinc-500 font-mono">No pages recorded yet.</p>
                      ) : (
                        data.topPages.map((p) => (
                          <div
                            key={p.path}
                            className="flex items-center justify-between gap-2 pb-2 border-b border-[#202030] last:border-0"
                          >
                            <span className="font-mono text-zinc-200 truncate">{p.path}</span>
                            <span className="font-mono text-zinc-400 shrink-0">
                              <strong className="text-white">{p.views}</strong> views •{" "}
                              {p.uniqueIps} IPs
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </section>

                  {/* Top Countries */}
                  <section className="rounded-2xl border border-[#262638] bg-[#14141e] p-5">
                    <h3 className="text-sm font-bold text-white mb-3">Top Countries (Geo-IP)</h3>
                    <div className="space-y-2.5 text-xs">
                      {data.countries.length === 0 ? (
                        <p className="text-zinc-500 font-mono">No geo data recorded yet.</p>
                      ) : (
                        data.countries.map((c) => (
                          <div
                            key={c.country}
                            className="flex items-center justify-between gap-2 pb-2 border-b border-[#202030] last:border-0"
                          >
                            <span className="font-semibold text-white">{c.country}</span>
                            <span className="font-mono text-zinc-400">
                              <strong className="text-yellow-400">{c.uniqueIps}</strong> IPs •{" "}
                              {c.visits} views
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </section>

                  {/* Device Split */}
                  <section className="rounded-2xl border border-[#262638] bg-[#14141e] p-5">
                    <h3 className="text-sm font-bold text-white mb-3">Devices &amp; Bot Traffic</h3>
                    <div className="space-y-3 text-xs">
                      {data.devices.length === 0 ? (
                        <p className="text-zinc-500 font-mono">No device data yet.</p>
                      ) : (
                        data.devices.map((d) => (
                          <div key={d.device} className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="uppercase font-mono font-bold text-zinc-200">
                                {d.device}
                              </span>
                              <span className="font-mono text-zinc-400">
                                {d.count} ({d.sharePct}%)
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-[#1f1f2e] overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  d.device === "bot" ? "bg-rose-500" : "bg-sky-400"
                                }`}
                                style={{ width: `${d.sharePct}%` }}
                              />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </section>
                </div>

                {/* IP Visitors Table */}
                <section className="rounded-2xl border border-[#262638] bg-[#14141e] overflow-hidden">
                  <div className="p-5 border-b border-[#262638] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        Unique Visitors by IP Address (Click-Fraud &amp; Lead Audit)
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Inspect individual visitor IPs, traffic channels, repeat sessions, conversions, and suspicious high-frequency click behavior.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={ipSearch}
                          onChange={(e) => setIpSearch(e.target.value)}
                          placeholder="Search IP, country, UTM..."
                          className="pl-8 pr-3 py-1.5 rounded-lg border border-[#2b2b3d] bg-[#0e0e14] text-xs text-white focus:border-yellow-400 focus:outline-none"
                        />
                      </div>
                      {(["all", "converted", "returning", "suspicious", "bots"] as const).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setIpFilter(f)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono uppercase border cursor-pointer ${
                            ipFilter === f
                              ? "bg-yellow-400 text-black border-yellow-400 font-bold"
                              : "bg-[#101018] text-zinc-400 border-[#262638] hover:text-white"
                          }`}
                        >
                          {f === "bots" ? `Bots (${data.kpis.botHits})` : f}
                        </button>
                      ))}
                    </div>
                  </div>

                  {ipFilter === "bots" ? (
                    data.botIps.length === 0 ? (
                      <div className="p-10 text-center text-xs font-mono text-zinc-500">
                        No automated crawler/bot IPs detected in this range.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="text-[10px] font-mono uppercase text-zinc-400 bg-[#101018] border-b border-[#262638]">
                            <tr>
                              <th className="py-3 px-4">Bot / Crawler IP</th>
                              <th className="py-3 px-3">Country</th>
                              <th className="py-3 px-3 text-right">Hits</th>
                              <th className="py-3 px-3">Last Path</th>
                              <th className="py-3 px-3">User Agent</th>
                              <th className="py-3 px-4 text-right">Last Seen</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#202030]">
                            {data.botIps.map((bot) => (
                              <tr key={bot.visitorIp} className="hover:bg-[#191926]">
                                <td className="py-2.5 px-4 font-mono font-bold text-rose-300">
                                  {bot.visitorIp}
                                </td>
                                <td className="py-2.5 px-3 text-zinc-300">{bot.country}</td>
                                <td className="py-2.5 px-3 text-right font-mono font-bold text-white">
                                  {bot.hits}
                                </td>
                                <td className="py-2.5 px-3 font-mono text-zinc-400">{bot.lastPath}</td>
                                <td className="py-2.5 px-3 font-mono text-[11px] text-zinc-400 max-w-[280px] truncate">
                                  {bot.userAgent}
                                </td>
                                <td className="py-2.5 px-4 text-right font-mono text-[11px] text-zinc-400">
                                  {new Date(bot.lastSeen).toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )
                  ) : filteredIps.length === 0 ? (
                    <div className="p-10 text-center text-xs font-mono text-zinc-500">
                      No human IP visitors recorded in this range yet (tracking started live today—visit artwork-adv.com to see your IP appear instantly, or click &ldquo;Bots ({data.kpis.botHits})&rdquo; above to inspect server crawlers).
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[10px] font-mono uppercase text-zinc-400 bg-[#101018] border-b border-[#262638]">
                          <tr>
                            <th className="py-3 px-4">IP Address</th>
                            <th className="py-3 px-3">Location</th>
                            <th className="py-3 px-3">Device / Browser</th>
                            <th className="py-3 px-3">Channel / UTM</th>
                            <th className="py-3 px-3 text-right">Views</th>
                            <th className="py-3 px-3 text-right">Leads</th>
                            <th className="py-3 px-3">Last Page</th>
                            <th className="py-3 px-4 text-right">Last Seen</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#202030]">
                          {filteredIps.map((row) => (
                            <tr key={row.ipHash} className="hover:bg-[#191926]">
                              <td className="py-2.5 px-4 font-mono">
                                <div className="flex items-center gap-2">
                                  <span className="text-white font-bold">{row.visitorIp}</span>
                                  {row.isReturning && (
                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300">
                                      RETURNING
                                    </span>
                                  )}
                                  {row.isSuspicious && (
                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300">
                                      SUSPICIOUS
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 text-zinc-300">
                                {row.country}
                                {row.city ? ` • ${row.city}` : ""}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-zinc-400">
                                {row.deviceType} / {row.browser}
                              </td>
                              <td className="py-2.5 px-3">
                                <div className="text-zinc-200 font-semibold">{row.channel}</div>
                                {row.utmCampaign && (
                                  <div className="text-[10px] font-mono text-yellow-300">
                                    {row.utmCampaign}
                                  </div>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono font-bold text-white">
                                {row.pageViews}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono">
                                <span
                                  className={
                                    row.conversions > 0
                                      ? "text-emerald-400 font-bold"
                                      : "text-zinc-500"
                                  }
                                >
                                  {row.conversions}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 font-mono text-zinc-400 max-w-[160px] truncate">
                                {row.lastPath}
                              </td>
                              <td className="py-2.5 px-4 text-right font-mono text-[11px] text-zinc-400">
                                {new Date(row.lastSeen).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* ================================================================
                TAB 3: UTM BUILDER & TRACKING PIXELS
               ================================================================ */}
            {activeTab === "toolkit" && (
              <UtmAndPixelsPanel
                pixels={data.pixels}
                isSavingPixels={isSavingPixels}
                onSavePixels={handleSavePixels}
                onCreateCampaignFromUtm={(utm) => {
                  setEditingCampaign(null);
                  setPrefillUtm(utm);
                  setCampaignModalOpen(true);
                }}
              />
            )}

            {/* ================================================================
                TAB 4: SERVER ERRORS & INFRASTRUCTURE HEALTH
               ================================================================ */}
            {activeTab === "errors" && (
              <div className="space-y-6">
                {/* Live Infrastructure Probes */}
                {data.infrastructure && (
                  <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="rounded-2xl border border-[#262638] bg-[#14141e] p-4 flex items-center justify-between">
                      <div>
                        <div className="text-[11px] font-mono uppercase text-zinc-400">
                          Supabase PostgreSQL
                        </div>
                        <div className="text-sm font-bold text-emerald-400 mt-1 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Connected &amp; Healthy</span>
                        </div>
                      </div>
                      <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {data.infrastructure.database.latencyMs} ms
                      </span>
                    </div>

                    <div className="rounded-2xl border border-[#262638] bg-[#14141e] p-4 flex items-center justify-between">
                      <div className="min-w-0">
                        <div className="text-[11px] font-mono uppercase text-zinc-400">
                          Public Website (Vercel)
                        </div>
                        <div
                          className={`text-sm font-bold mt-1 flex items-center gap-1.5 ${
                            data.infrastructure.publicSite.ok
                              ? "text-emerald-400"
                              : "text-rose-400"
                          }`}
                        >
                          {data.infrastructure.publicSite.ok ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <AlertTriangle className="w-4 h-4" />
                          )}
                          <span>HTTP {data.infrastructure.publicSite.status || "ERR"}</span>
                        </div>
                      </div>
                      <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-[#1c1c2a] text-zinc-200 border border-[#2b2b3d]">
                        {data.infrastructure.publicSite.latencyMs} ms
                      </span>
                    </div>

                    <div className="rounded-2xl border border-[#262638] bg-[#14141e] p-4 flex items-center justify-between">
                      <div className="min-w-0">
                        <div className="text-[11px] font-mono uppercase text-zinc-400">
                          Namecheap Media Host
                        </div>
                        <div
                          className={`text-sm font-bold mt-1 flex items-center gap-1.5 ${
                            data.infrastructure.mediaHost.ok
                              ? "text-emerald-400"
                              : "text-rose-400"
                          }`}
                        >
                          {data.infrastructure.mediaHost.ok ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <AlertTriangle className="w-4 h-4" />
                          )}
                          <span>HTTP {data.infrastructure.mediaHost.status || "ERR"}</span>
                        </div>
                      </div>
                      <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-[#1c1c2a] text-zinc-200 border border-[#2b2b3d]">
                        {data.infrastructure.mediaHost.latencyMs} ms
                      </span>
                    </div>
                  </section>
                )}

                {/* Live Database Table Counts & Server Runtime Telemetry */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="rounded-2xl border border-[#262638] bg-[#14141e] p-5 space-y-3">
                    <h3 className="text-sm font-bold text-white">
                      Supabase Database Tables (Live Row Counts)
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-center">
                      {[
                        { label: "Projects", val: data.dbTableCounts.projects, color: "text-yellow-400" },
                        { label: "Companies", val: data.dbTableCounts.companies, color: "text-sky-300" },
                        { label: "Leads", val: data.dbTableCounts.inquiries, color: "text-emerald-400" },
                        { label: "IP Events", val: data.dbTableCounts.visitorEvents, color: "text-purple-300" },
                        { label: "Campaigns", val: data.dbTableCounts.mediaCampaigns, color: "text-amber-300" },
                        { label: "Errors", val: data.dbTableCounts.serverErrors, color: "text-rose-400" },
                        { label: "Audit Logs", val: data.dbTableCounts.auditLogs, color: "text-white" },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="rounded-xl bg-[#101018] border border-[#222234] p-2.5"
                        >
                          <div className={`text-base font-black ${row.color}`}>
                            {fmtNum(row.val)}
                          </div>
                          <div className="text-[10px] text-zinc-400 uppercase">{row.label}</div>
                        </div>
                      ))}
                    </div>
                    {data.infrastructure?.runtime && (
                      <div className="pt-2 border-t border-[#222234] flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono text-zinc-400">
                        <span>Node: {data.infrastructure.runtime.nodeVersion}</span>
                        <span>Heap: {data.infrastructure.runtime.heapUsedMb} MB</span>
                        <span>Region: {data.infrastructure.runtime.region}</span>
                        <span>Storage: {data.infrastructure.runtime.mediaProvider}</span>
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[#262638] bg-[#14141e] p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">
                        Recent Server &amp; CMS Activity
                      </h3>
                      <span className="text-[11px] font-mono text-zinc-400">
                        {fmtNum(data.serverActivity.totalAuditLogs)} total logs
                      </span>
                    </div>
                    <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                      {data.serverActivity.recent.slice(0, 12).map((act) => (
                        <div
                          key={act.id}
                          className="flex items-center justify-between gap-2 text-xs px-3 py-1.5 rounded-lg bg-[#101018] border border-[#202030]"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-yellow-400/15 text-yellow-300">
                              {act.action}
                            </span>
                            <span className="font-mono text-zinc-200 truncate">
                              {act.entityType}/{act.entityId}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-zinc-500 shrink-0">
                            {new Date(act.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Error Logs Table */}
                <section className="rounded-2xl border border-[#262638] bg-[#14141e] overflow-hidden">
                  <div className="p-5 border-b border-[#262638] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <Activity className="w-4 h-4 text-rose-400" />
                        <span>Server, API &amp; Client Error Logs</span>
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Captures 500 API exceptions &amp; uncaught browser errors so paid ad landing pages never break silently.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {(["unresolved", "critical", "all"] as const).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setErrorFilter(f)}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-mono uppercase border cursor-pointer ${
                            errorFilter === f
                              ? "bg-yellow-400 text-black border-yellow-400 font-bold"
                              : "bg-[#101018] text-zinc-400 border-[#262638] hover:text-white"
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredErrors.length === 0 ? (
                    <div className="p-12 text-center space-y-2">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                      <p className="text-sm font-bold text-white">All Clear — Zero Active Errors!</p>
                      <p className="text-xs text-zinc-400">
                        No {errorFilter === "all" ? "" : errorFilter} server or client errors recorded in the selected time range.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#202030]">
                      {filteredErrors.map((err) => {
                        const isExpanded = expandedErrorId === err.id;
                        return (
                          <div key={err.id} className="p-4 hover:bg-[#191926] space-y-2">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="space-y-1 min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                                      err.severity === "critical"
                                        ? "bg-rose-500/25 text-rose-300 border border-rose-500/40"
                                        : err.severity === "warning"
                                          ? "bg-amber-500/20 text-amber-300"
                                          : "bg-red-500/20 text-red-300"
                                    }`}
                                  >
                                    {err.severity}
                                  </span>
                                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#222234] text-zinc-300">
                                    {err.source} • {err.method} {err.statusCode}
                                  </span>
                                  <span className="text-xs font-mono text-yellow-300 truncate">
                                    {err.route}
                                  </span>
                                  {err.visitorIp && (
                                    <span className="text-[10px] font-mono text-zinc-500">
                                      IP: {err.visitorIp}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-white font-medium break-words">
                                  {err.errorMessage}
                                </p>
                                <div className="text-[10px] font-mono text-zinc-500">
                                  {new Date(err.createdAt).toLocaleString()}
                                  {err.resolved && err.resolvedBy
                                    ? ` • Resolved by ${err.resolvedBy}`
                                    : ""}
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                {err.stackPreview && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedErrorId(isExpanded ? null : err.id)
                                    }
                                    className="px-2.5 py-1 rounded-lg bg-[#202032] text-[11px] font-mono text-zinc-300 hover:text-white cursor-pointer"
                                  >
                                    {isExpanded ? "Hide Stack" : "Stack"}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleToggleResolveError(err.id, !err.resolved)
                                  }
                                  className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                                    err.resolved
                                      ? "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                                      : "bg-emerald-500 hover:bg-emerald-400 text-black"
                                  }`}
                                >
                                  {err.resolved ? "Reopen" : "Mark Resolved"}
                                </button>
                              </div>
                            </div>

                            {isExpanded && err.stackPreview && (
                              <pre className="p-3 rounded-xl bg-[#0a0a10] border border-[#262638] text-[11px] font-mono text-rose-200/90 overflow-x-auto whitespace-pre-wrap">
                                {err.stackPreview}
                              </pre>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>
            )}
          </>
        )}
      </main>

      <CampaignModal
        open={campaignModalOpen}
        editing={editingCampaign}
        prefillUtm={prefillUtm}
        isSaving={isSavingCampaign}
        onClose={() => {
          setCampaignModalOpen(false);
          setEditingCampaign(null);
          setPrefillUtm(undefined);
        }}
        onSave={handleSaveCampaign}
      />
    </div>
  );
}
