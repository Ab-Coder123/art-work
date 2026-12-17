"use client";

import React from "react";
import Script from "next/script";
import type { TrackingPixelsConfig } from "@art-work/types";

const SAFE_META_ID = /^\d{6,25}$/;
const SAFE_GA4_ID = /^G-[A-Z0-9]{4,20}$/i;
const SAFE_GTM_ID = /^GTM-[A-Z0-9]{4,20}$/i;
const SAFE_TIKTOK_ID = /^[A-Z0-9]{8,30}$/i;
const SAFE_LINKEDIN_ID = /^\d{4,16}$/;

/**
 * Dynamically injects validated Media Buying ad pixels (Meta, GA4, GTM, TikTok, LinkedIn)
 * configured from the Admin Dashboard (/analytics) using native Next.js <Script> tags.
 * Renders 0 bytes when disabled or unconfigured.
 */
export function TrackingPixelsHost({ config }: { config: TrackingPixelsConfig }) {
  if (!config || !config.enabled) return null;

  const metaId = SAFE_META_ID.test(config.metaPixelId.trim()) ? config.metaPixelId.trim() : "";
  const ga4Id = SAFE_GA4_ID.test(config.ga4MeasurementId.trim())
    ? config.ga4MeasurementId.trim()
    : "";
  const gtmId = SAFE_GTM_ID.test(config.gtmContainerId.trim()) ? config.gtmContainerId.trim() : "";
  const tiktokId = SAFE_TIKTOK_ID.test(config.tiktokPixelId.trim())
    ? config.tiktokPixelId.trim()
    : "";
  const linkedinId = SAFE_LINKEDIN_ID.test(config.linkedinPartnerId.trim())
    ? config.linkedinPartnerId.trim()
    : "";

  if (!metaId && !ga4Id && !gtmId && !tiktokId && !linkedinId) return null;

  return (
    <>
      {/* Google Tag Manager */}
      {gtmId && (
        <>
          <Script id="aw-gtm-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});`}
          </Script>
          <Script
            id="aw-gtm-lib"
            src={`https://www.googletagmanager.com/gtm.js?id=${gtmId}`}
            strategy="afterInteractive"
          />
        </>
      )}

      {/* Google Analytics 4 */}
      {ga4Id && (
        <>
          <Script
            id="aw-ga4-lib"
            src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
            strategy="afterInteractive"
          />
          <Script id="aw-ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga4Id}');`}
          </Script>
        </>
      )}

      {/* Meta (Facebook / Instagram) Pixel */}
      {metaId && (
        <>
          <Script id="aw-meta-init" strategy="afterInteractive">
            {`(function(w){if(w.fbq)return;var n=w.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!w._fbq)w._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];n('init','${metaId}');n('track','PageView');})(window);`}
          </Script>
          <Script
            id="aw-meta-lib"
            src="https://connect.facebook.net/en_US/fbevents.js"
            strategy="afterInteractive"
          />
        </>
      )}

      {/* TikTok Pixel */}
      {tiktokId && (
        <>
          <Script id="aw-tiktok-init" strategy="afterInteractive">
            {`(function(w,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(a,e){a[e]=function(){a.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq._i=ttq._i||{};ttq._i['${tiktokId}']=[];ttq._t=ttq._t||{};ttq._t['${tiktokId}']=+new Date;ttq.page();})(window,'ttq');`}
          </Script>
          <Script
            id="aw-tiktok-lib"
            src={`https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${tiktokId}&lib=ttq`}
            strategy="afterInteractive"
          />
        </>
      )}

      {/* LinkedIn Insight Tag */}
      {linkedinId && (
        <>
          <Script id="aw-linkedin-init" strategy="afterInteractive">
            {`window._linkedin_partner_id="${linkedinId}";window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];window._linkedin_data_partner_ids.push("${linkedinId}");`}
          </Script>
          <Script
            id="aw-linkedin-lib"
            src="https://snap.licdn.com/li.lms-analytics/insight.min.js"
            strategy="afterInteractive"
          />
        </>
      )}
    </>
  );
}
