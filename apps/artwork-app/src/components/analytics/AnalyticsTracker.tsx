"use client";

import React, { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { VisitorEventType } from "@art-work/types";

const SESSION_KEY = "aw_analytics_sid_v1";
const ATTRIBUTION_KEY = "aw_analytics_attr_v1";

interface AttributionState {
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  fbclid?: string;
  gclid?: string;
  ttclid?: string;
  liFatId?: string;
  sclid?: string;
}

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
    ttq?: { track?: (...args: unknown[]) => void };
  }
}

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "ssr";
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing && existing.length >= 8) return existing;
    const sid =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `sid_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_KEY, sid);
    return sid;
  } catch {
    return `sid_${Date.now()}`;
  }
}

function readAndPersistAttribution(searchParams: URLSearchParams): AttributionState {
  if (typeof window === "undefined") return {};
  let stored: AttributionState = {};
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_KEY);
    if (raw) stored = JSON.parse(raw) as AttributionState;
  } catch {
    stored = {};
  }

  const incoming: AttributionState = {
    utmSource: searchParams.get("utm_source") || undefined,
    utmMedium: searchParams.get("utm_medium") || undefined,
    utmCampaign: searchParams.get("utm_campaign") || undefined,
    utmContent: searchParams.get("utm_content") || undefined,
    utmTerm: searchParams.get("utm_term") || undefined,
    fbclid: searchParams.get("fbclid") || undefined,
    gclid: searchParams.get("gclid") || undefined,
    ttclid: searchParams.get("ttclid") || undefined,
    liFatId: searchParams.get("li_fat_id") || undefined,
    sclid: searchParams.get("sclid") || undefined,
  };

  const hasNewCampaignSignals = Boolean(
    incoming.utmSource ||
      incoming.utmCampaign ||
      incoming.fbclid ||
      incoming.gclid ||
      incoming.ttclid ||
      incoming.liFatId ||
      incoming.sclid
  );

  const merged: AttributionState = hasNewCampaignSignals
    ? {
        ...stored,
        ...Object.fromEntries(Object.entries(incoming).filter(([, v]) => Boolean(v))),
      }
    : stored;

  if (!merged.referrer && typeof document !== "undefined" && document.referrer) {
    try {
      const refHost = new URL(document.referrer).hostname;
      if (refHost !== window.location.hostname) {
        merged.referrer = document.referrer.slice(0, 800);
      }
    } catch {
      // Ignore invalid referrer
    }
  }

  try {
    window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota errors
  }

  return merged;
}

function sendBeaconJson(url: string, payload: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const body = JSON.stringify(payload);
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon(url, blob)) return;
    }
  } catch {
    // Fallback to fetch
  }
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {
    // Silent telemetry failure
  });
}

/**
 * Public helper to fire high-intent conversion events from any UI component
 * (automatically attaches persisted UTM/ClickID attribution + fires Meta/GA4 pixels if loaded).
 */
export function trackAnalyticsEvent(
  eventType: VisitorEventType,
  details?: {
    path?: string;
    category?: string | null;
    projectSlug?: string | null;
    metadata?: Record<string, unknown>;
  }
) {
  if (typeof window === "undefined") return;
  const searchParams = new URLSearchParams(window.location.search);
  const attr = readAndPersistAttribution(searchParams);
  const sessionId = getOrCreateSessionId();
  const path = details?.path || window.location.pathname || "/";

  sendBeaconJson("/api/analytics/collect", {
    eventType,
    sessionId,
    path,
    category: details?.category || searchParams.get("category") || undefined,
    projectSlug: details?.projectSlug || searchParams.get("project") || undefined,
    ...attr,
    metadata: details?.metadata || {},
  });

  // Forward key conversion events to loaded Ad Pixels (Meta / GA4 / TikTok)
  try {
    if (eventType === "brief_submit") {
      window.fbq?.("track", "Lead", { content_name: "Event Brief Submission" });
      window.gtag?.("event", "generate_lead", { event_category: "conversion" });
      window.ttq?.track?.("SubmitForm");
    } else if (eventType === "whatsapp_click" || eventType === "phone_click") {
      window.fbq?.("track", "Contact", { content_name: eventType });
      window.gtag?.("event", eventType, { event_category: "engagement" });
      window.ttq?.track?.("Contact");
    }
  } catch {
    // Ignore third-party pixel errors
  }
}

function AnalyticsTrackerInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedRouteRef = useRef<string>("");
  const reportedErrorsRef = useRef<Set<string>>(new Set());

  // 1. Track route page views + UTM / Ad Click ID attribution
  useEffect(() => {
    if (!pathname) return;
    const queryStr = searchParams?.toString() || "";
    const routeKey = queryStr ? `${pathname}?${queryStr}` : pathname;
    if (lastTrackedRouteRef.current === routeKey) return;
    lastTrackedRouteRef.current = routeKey;

    const params = new URLSearchParams(queryStr);
    const attr = readAndPersistAttribution(params);
    const sessionId = getOrCreateSessionId();

    sendBeaconJson("/api/analytics/collect", {
      eventType: "page_view",
      sessionId,
      path: pathname,
      category: params.get("category") || undefined,
      projectSlug: params.get("project") || undefined,
      ...attr,
    });
  }, [pathname, searchParams]);

  // 2. Auto-track high-intent clicks (WhatsApp, Phone, Email, Gallery Categories)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.("a") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href") || "";
      if (!href) return;

      if (href.includes("wa.me") || href.includes("api.whatsapp.com")) {
        trackAnalyticsEvent("whatsapp_click", {
          metadata: { label: anchor.textContent?.trim().slice(0, 60) || "WhatsApp" },
        });
      } else if (href.startsWith("tel:")) {
        trackAnalyticsEvent("phone_click");
      } else if (href.startsWith("mailto:")) {
        trackAnalyticsEvent("email_click");
      } else if (href.startsWith("/gallery?category=")) {
        const cat = new URL(href, window.location.origin).searchParams.get("category");
        trackAnalyticsEvent("gallery_category_click", {
          path: "/gallery",
          category: cat,
        });
      }
    };

    document.addEventListener("click", onClick, { capture: true, passive: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  // 3. Capture uncaught client/runtime errors (deduplicated per session)
  useEffect(() => {
    const reportError = (message: string, stack?: string, severity: "error" | "critical" = "error") => {
      const cleanMsg = (message || "Unknown client error").slice(0, 600);
      if (reportedErrorsRef.current.has(cleanMsg) || reportedErrorsRef.current.size >= 8) return;
      reportedErrorsRef.current.add(cleanMsg);

      sendBeaconJson("/api/analytics/error", {
        source: "client",
        severity,
        route: window.location.pathname || "/",
        method: "CLIENT",
        statusCode: 500,
        errorMessage: cleanMsg,
        stackPreview: stack ? stack.slice(0, 1500) : undefined,
      });
    };

    const onWindowError = (event: ErrorEvent) => {
      if (!event.message || event.message === "Script error.") return;
      reportError(event.message, event.error?.stack);
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const msg =
        reason instanceof Error
          ? reason.message
          : typeof reason === "string"
            ? reason
            : "Unhandled promise rejection";
      reportError(msg, reason instanceof Error ? reason.stack : undefined);
    };

    window.addEventListener("error", onWindowError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);
    return () => {
      window.removeEventListener("error", onWindowError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, []);

  return null;
}

export function AnalyticsTracker() {
  return (
    <Suspense fallback={null}>
      <AnalyticsTrackerInner />
    </Suspense>
  );
}
