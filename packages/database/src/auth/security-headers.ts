export interface SecurityHeaderOptions {
  isProduction?: boolean;
  appType?: "web" | "admin";
  customCsp?: Record<string, string[]>;
}

export interface NextHeaderRule {
  key: string;
  value: string;
}

/**
 * Builds Content-Security-Policy directive string.
 */
export function buildContentSecurityPolicy(options: SecurityHeaderOptions = {}): string {
  const isProduction = options.isProduction ?? (typeof process !== "undefined" && process.env?.NODE_ENV === "production");
  const isAdmin = options.appType === "admin";

  const defaultDirectives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      "'unsafe-eval'",
      "https://va.vercel-scripts.com",
      ...(!isAdmin
        ? [
            "https://connect.facebook.net",
            "https://www.googletagmanager.com",
            "https://www.google-analytics.com",
            "https://analytics.tiktok.com",
            "https://snap.licdn.com",
          ]
        : []),
    ],
    "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      "https://images.unsplash.com",
      "https://i.ytimg.com",
      "https://img.youtube.com",
      "https://*.supabase.co",
      "https://mir-s3-cdn-cf.behance.net",
      "https://*.behance.net",
      "https://a5.behance.net",
      "https://*.fbcdn.net",
      "https://*.facebook.com",
      "https://media.artwork-adv.com",
      ...(!isAdmin
        ? [
            "https://www.google-analytics.com",
            "https://www.googletagmanager.com",
            "https://analytics.tiktok.com",
            "https://px.ads.linkedin.com",
          ]
        : []),
    ],
    "font-src": ["'self'", "data:", "https://fonts.gstatic.com"],
    "frame-src": [
      "'self'",
      "https://*.supabase.co",
      "https://media.artwork-adv.com",
      "https://docs.google.com",
      "https://drive.google.com",
      "https://www.youtube.com",
      "https://www.youtube-nocookie.com",
      "https://www.facebook.com",
      "https://web.facebook.com",
    ],
    "connect-src": [
      "'self'",
      "https://*.supabase.co",
      "wss://*.supabase.co",
      "https://*.vercel-insights.com",
      "https://vitals.vercel-insights.com",
      "https://va.vercel-scripts.com",
      ...(!isAdmin
        ? [
            "https://www.google-analytics.com",
            "https://region1.google-analytics.com",
            "https://analytics.google.com",
            "https://www.googletagmanager.com",
            "https://connect.facebook.net",
            "https://www.facebook.com",
            "https://analytics.tiktok.com",
            "https://px.ads.linkedin.com",
          ]
        : []),
    ],
    "media-src": ["'self'", "data:", "blob:", "https://*.supabase.co", "https://media.artwork-adv.com"],
    "object-src": ["'self'", "https://*.supabase.co", "https://media.artwork-adv.com", "data:", "blob:"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": [isAdmin ? "'none'" : "'self' https://developer-portfolio-sigma-pink.vercel.app https://developer-portfolio-admin.vercel.app https://*.vercel.app http://localhost:*"],
  };

  if (isProduction) {
    defaultDirectives["upgrade-insecure-requests"] = [];
  }

  // Merge custom CSP directives
  if (options.customCsp) {
    for (const [key, values] of Object.entries(options.customCsp)) {
      if (!defaultDirectives[key]) {
        defaultDirectives[key] = [...values];
      } else {
        defaultDirectives[key] = Array.from(new Set([...defaultDirectives[key], ...values]));
      }
    }
  }

  return Object.entries(defaultDirectives)
    .map(([directive, sources]) => {
      if (sources.length === 0) return directive;
      return `${directive} ${sources.join(" ")}`;
    })
    .join("; ");
}

/**
 * Returns a map of standard HTTP security headers.
 */
export function getSecurityHeadersMap(options: SecurityHeaderOptions = {}): Record<string, string> {
  const isProduction = options.isProduction ?? (typeof process !== "undefined" && process.env?.NODE_ENV === "production");
  const isAdmin = options.appType === "admin";

  const headers: Record<string, string> = {
    "Content-Security-Policy": buildContentSecurityPolicy(options),
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": isAdmin ? "DENY" : "SAMEORIGIN",
    "X-XSS-Protection": "1; mode=block",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  };

  if (isProduction) {
    // 2 years HSTS with preload and subdomains
    headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload";
  }

  return headers;
}

/**
 * Returns security headers formatted for Next.js next.config.ts `headers()` array.
 */
export function getSecurityHeaders(options: SecurityHeaderOptions = {}): NextHeaderRule[] {
  const headersMap = getSecurityHeadersMap(options);
  return Object.entries(headersMap).map(([key, value]) => ({ key, value }));
}

/**
 * Applies security headers to a Response object.
 */
export function applySecurityHeaders<T extends Response>(
  response: T,
  options: SecurityHeaderOptions = {}
): T {
  const headersMap = getSecurityHeadersMap(options);
  for (const [key, value] of Object.entries(headersMap)) {
    response.headers.set(key, value);
  }
  return response;
}
