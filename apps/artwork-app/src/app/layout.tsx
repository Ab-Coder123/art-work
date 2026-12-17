import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { Plus_Jakarta_Sans, Permanent_Marker, Cairo } from "next/font/google";
import { LOCALE_COOKIE_NAME, isValidLocale, type Locale } from "@art-work/types";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const permanentMarker = Permanent_Marker({
  subsets: ["latin"],
  variable: "--font-permanent-marker",
  weight: ["400"],
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-arabic",
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL &&
  !process.env.NEXT_PUBLIC_SITE_URL.includes("artwork-marketing.vercel.app")
    ? process.env.NEXT_PUBLIC_SITE_URL
    : "https://www.artwork-adv.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Artwork Marketing Solution",
  description:
    "We are Art Work: an interdisciplinary marketing and experiential design collective translating bold cultural visions into arena-scale reality.",
  keywords: [
    "Art Work",
    "Marketing Solutions",
    "Arena Scenography",
    "Kinetic Typography",
    "3D Stage Design",
    "Experiential Marketing",
    "Creative Studio",
  ],
  authors: [{ name: "Art Work Collective" }],
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/icon.png",
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: "Artwork Marketing Solution",
    description:
      "Interdisciplinary marketing and experiential design collective translating bold cultural visions into arena-scale reality.",
    url: SITE_URL,
    siteName: "Artwork Marketing Solution",
    images: [
      {
        url: `${SITE_URL}/assets/images/artwork-share-logo.jpg`,
        secureUrl: `${SITE_URL}/assets/images/artwork-share-logo.jpg`,
        width: 1200,
        height: 627,
        alt: "Art Work Marketing Solutions",
        type: "image/jpeg",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Artwork Marketing Solution",
    description:
      "Interdisciplinary marketing and experiential design collective translating bold cultural visions into arena-scale reality.",
    images: [`${SITE_URL}/assets/images/artwork-share-logo.jpg`],
  },
  other: {
    image: `${SITE_URL}/assets/images/artwork-share-logo.jpg`,
  },
};

import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { FloatingContactWidget } from "@/components/home/FloatingContactWidget";
import { SeasonalModeHost } from "@/components/modes/SeasonalModeHost";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";
import { TrackingPixelsHost } from "@/components/analytics/TrackingPixelsHost";
import { getInitialSiteModes } from "@/lib/siteModes";
import { getInitialTrackingPixels } from "@/lib/trackingPixels";

async function resolveRootLocale(): Promise<Locale> {
  try {
    const headerStore = await headers();
    const hLocale = headerStore.get("x-artwork-locale");
    if (isValidLocale(hLocale)) return hLocale;
    const cookieStore = await cookies();
    const cLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
    if (isValidLocale(cLocale)) return cLocale;
  } catch {
    // Fallback cleanly during static pre-rendering
  }
  return "en";
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [initialLocale, initialModes, initialPixels] = await Promise.all([
    resolveRootLocale(),
    getInitialSiteModes(),
    getInitialTrackingPixels(),
  ]);
  const initialDir = initialLocale === "ar" ? "rtl" : "ltr";
  const supabaseOrigin = (() => {
    try {
      return process.env.NEXT_PUBLIC_SUPABASE_URL
        ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin
        : null;
    } catch {
      return null;
    }
  })();

  return (
    <html
      lang={initialLocale}
      dir={initialDir}
      data-site-mode={initialModes.activeMode}
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${permanentMarker.variable} ${cairo.variable} scroll-smooth`}
    >
      <head>
        {supabaseOrigin && (
          <>
            <link rel="preconnect" href={supabaseOrigin} crossOrigin="anonymous" />
            <link rel="dns-prefetch" href={supabaseOrigin} />
          </>
        )}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("artwork_theme");var d=window.matchMedia("(prefers-color-scheme: dark)").matches;if(t==="dark"||(!t&&d)||(t==="system"&&d)){document.documentElement.classList.add("dark");document.documentElement.setAttribute("data-theme","dark");document.documentElement.style.colorScheme="dark";}else{document.documentElement.classList.remove("dark");document.documentElement.setAttribute("data-theme","light");document.documentElement.style.colorScheme="light";}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="bg-white dark:bg-[#0C0C10] text-black dark:text-[#F3F3F5] font-body selection:bg-yellow-400 selection:text-black antialiased overflow-x-hidden relative transition-colors duration-200">
        <ThemeProvider>
          <TrackingPixelsHost config={initialPixels} />
          <AnalyticsTracker />
          <SeasonalModeHost initialModes={initialModes} />
          {children}
          <FloatingContactWidget />
        </ThemeProvider>
      </body>
    </html>
  );
}
