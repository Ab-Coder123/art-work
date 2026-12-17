/**
 * Art Work Unified Domain & Content Types
 * Single source of truth shared across @art-work/artwork-app, @art-work/admin, and @art-work/database
 */

import type {
  CompanyTranslationsMap,
  Locale,
  ProjectTranslationsMap,
} from "./i18n";

export * from "./i18n";

export type ProjectCategorySlug =
  | "stage"
  | "conferences"
  | "booths"
  | "branding"
  | "tech"
  | "led";

export type ProjectCategory = "all" | ProjectCategorySlug;

export type PublicationStatus = "published" | "draft" | "archived";

/**
 * Unified Frontend & Dashboard Project Record
 */
export interface ProjectRecord {
  id: string; // Stable slug identifier (e.g. "neon-horizon")
  slug?: string;
  title: string;
  stamp: string; // e.g. "STAMP_PASS: ARENA_01"
  metaBadge: string; // e.g. "OCT 2025"
  cadId: string; // e.g. "CAD_ID: NH_TOUR_V4"
  image: string; // e.g. "/assets/images/gallery/project_01_neon_horizon.jpg"
  altText: string;
  category: ProjectCategorySlug;
  year?: number;
  tags: string[];
  stats: string; // e.g. "⚡ 52,000 Fans / Night"
  statsSub: string; // e.g. "0.0s DMX Latency • 100% Custom Rig"
  description: string;
  client: string;
  specs: string[];
  status: PublicationStatus;
  order: number;
  featured?: boolean;
  /** Validated 11-character YouTube Video or Reel/Short ID */
  youtubeVideoId?: string | null;
  /** Canonical watch or shorts URL (never raw iframe HTML) */
  youtubeUrl?: string | null;
  /** Headline extracted or customized for the YouTube Video or Reel/Short */
  youtubeTitle?: string | null;
  /** Paragraph / narrative description for the YouTube Video or Reel/Short */
  youtubeDescription?: string | null;
  /** True when the YouTube media is a vertical 9:16 Reel / Short */
  isShort?: boolean;
  /** Attached showcase images / 3D spatial renders (especially for booth builds) */
  images?: string[];
  /** Attached architectural drawing, floorplan, or spec sheet PDF link */
  pdfUrl?: string | null;
  /** Display label for PDF document (e.g. "Architectural Plan & Specs PDF") */
  pdfTitle?: string | null;
  /** Optional Behance project showcase or portfolio link */
  behanceUrl?: string | null;
  /** Optional Facebook video or reel link */
  facebookUrl?: string | null;
  /** Optional localized text overrides (e.g. Arabic `translations.ar`) */
  translations?: ProjectTranslationsMap;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * PostgreSQL Row Representation (`public.projects`)
 */
export interface DbProjectRecord {
  id: string;
  slug: string;
  title: string;
  client: string;
  category: ProjectCategorySlug;
  year: number;
  description: string;
  tags: string[];
  stamp: string;
  meta_badge: string;
  cad_id: string;
  cover_image_url: string;
  cover_image_alt: string;
  stats_primary: string;
  stats_secondary: string;
  specs: string[];
  youtube_video_id?: string | null;
  youtube_url?: string | null;
  youtube_title?: string | null;
  youtube_description?: string | null;
  youtube_is_short?: boolean;
  images?: string[];
  pdf_url?: string | null;
  pdf_title?: string | null;
  behance_url?: string | null;
  facebook_url?: string | null;
  translations?: ProjectTranslationsMap | null;
  status: PublicationStatus;
  order_index: number;
  featured: boolean;
  created_by?: string | null;
  updated_by?: string | null;
  created_at?: string;
  updated_at?: string;
}

export const DEFAULT_PLACEHOLDER_COVER = "/assets/images/gallery/project_01_neon_horizon.jpg";

/**
 * Resolves the display thumbnail image for a project.
 * If a project has a YouTube video and its current cover image is empty or the generic
 * static placeholder, automatically extracts and uses the YouTube video thumbnail.
 */
export function getProjectThumbnailUrl(project: {
  image?: string | null;
  cover_image_url?: string | null;
  category?: string | null;
  pdfUrl?: string | null;
  pdf_url?: string | null;
  youtubeVideoId?: string | null;
  youtubeUrl?: string | null;
  youtube_video_id?: string | null;
  youtube_url?: string | null;
}): string {
  const currentImg = (project.image || project.cover_image_url || "").trim();
  const isGeneric = !currentImg || currentImg === DEFAULT_PLACEHOLDER_COVER || currentImg.includes("project_01_neon_horizon.jpg");

  const pdfLink = (project.pdfUrl || project.pdf_url || "").trim();
  if (pdfLink && isGeneric) {
    return project.category === "branding"
      ? "/assets/images/gallery/pdf_giveaways_catalog.svg"
      : "/assets/images/gallery/pdf_booth_blueprint.svg";
  }

  const ytInput =
    project.youtubeVideoId ||
    project.youtubeUrl ||
    project.youtube_video_id ||
    project.youtube_url;

  if (ytInput) {
    const parsed = resolveSafeYouTubeEmbed(ytInput);
    if (parsed?.videoId && isGeneric) {
      return `https://img.youtube.com/vi/${parsed.videoId}/hqdefault.jpg`;
    }
  }

  return currentImg || DEFAULT_PLACEHOLDER_COVER;
}

/**
 * Maps a PostgreSQL `public.projects` row into the unified `ProjectRecord` contract.
 */
export function mapDbProjectToRecord(row: DbProjectRecord): ProjectRecord {
  const parsedYt = resolveSafeYouTubeEmbed({
    youtubeUrl: row.youtube_url,
    youtubeVideoId: row.youtube_video_id,
    isShort: Boolean(row.youtube_is_short),
  });
  const resolvedImage = getProjectThumbnailUrl({
    image: row.cover_image_url,
    category: row.category,
    pdfUrl: row.pdf_url,
    youtubeVideoId: row.youtube_video_id,
    youtubeUrl: row.youtube_url,
  });

  return {
    id: row.slug || row.id,
    slug: row.slug,
    title: row.title,
    client: row.client,
    category: row.category,
    year: row.year,
    description: row.description,
    tags: row.tags || [],
    stamp: row.stamp,
    metaBadge: row.meta_badge,
    cadId: row.cad_id,
    image: resolvedImage,
    altText: row.cover_image_alt,
    stats: row.stats_primary,
    statsSub: row.stats_secondary,
    specs: row.specs || [],
    status: row.status,
    order: row.order_index,
    featured: row.featured,
    youtubeVideoId: row.youtube_video_id ?? parsedYt?.videoId ?? null,
    youtubeUrl: row.youtube_url ?? parsedYt?.canonicalUrl ?? null,
    youtubeTitle: row.youtube_title ?? null,
    youtubeDescription: row.youtube_description ?? null,
    isShort: Boolean(row.youtube_is_short ?? parsedYt?.isShort),
    images: row.images || (resolvedImage ? [resolvedImage] : []),
    pdfUrl: row.pdf_url ?? null,
    pdfTitle: row.pdf_title ?? null,
    behanceUrl: row.behance_url ?? null,
    facebookUrl: row.facebook_url ?? null,
    translations:
      row.translations && typeof row.translations === "object"
        ? row.translations
        : undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Maps a `ProjectRecord` into a PostgreSQL `public.projects` insert/update payload.
 */
export function mapRecordToDbProject(
  record: ProjectRecord
): Omit<DbProjectRecord, "id" | "created_at" | "updated_at"> {
  const parsedYt = resolveSafeYouTubeEmbed({
    youtubeUrl: record.youtubeUrl,
    youtubeVideoId: record.youtubeVideoId,
    isShort: record.isShort,
  });
  const resolvedCoverImage = getProjectThumbnailUrl({
    image: record.image,
    category: record.category,
    pdfUrl: record.pdfUrl,
    youtubeVideoId: parsedYt?.videoId,
    youtubeUrl: parsedYt?.canonicalUrl,
  });

  return {
    slug: record.slug || record.id,
    title: record.title,
    client: record.client,
    category: record.category,
    year: record.year ?? 2026,
    description: record.description,
    tags: record.tags,
    stamp: record.stamp,
    meta_badge: record.metaBadge,
    cad_id: record.cadId,
    cover_image_url: resolvedCoverImage,
    cover_image_alt: record.altText || record.title,
    stats_primary: record.stats,
    stats_secondary: record.statsSub,
    specs: record.specs,
    youtube_video_id: parsedYt ? parsedYt.videoId : null,
    youtube_url: parsedYt ? parsedYt.canonicalUrl : null,
    youtube_title: record.youtubeTitle ?? null,
    youtube_description: record.youtubeDescription ?? null,
    youtube_is_short: record.isShort ?? Boolean(parsedYt?.isShort),
    images: record.images || (record.image ? [record.image] : []),
    pdf_url: record.pdfUrl ?? null,
    pdf_title: record.pdfTitle ?? null,
    behance_url: record.behanceUrl ? String(record.behanceUrl).trim() : null,
    facebook_url: record.facebookUrl ? String(record.facebookUrl).trim() : null,
    translations: record.translations ?? {},
    status: record.status,
    order_index: record.order,
    featured: Boolean(record.featured),
  };
}

const SAFE_YT_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;
const SAFE_YT_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
  "youtu.be",
  "www.youtu.be",
]);

/**
 * Known boilerplate phrases YouTube uses as site-wide generic placeholders
 * when no specific video description is rendered or when a consent shell is served.
 */
export const GENERIC_YOUTUBE_DESCRIPTIONS = [
  "enjoy the videos and music you love",
  "share your videos with friends, family, and the world",
  "upload original content",
  "يمكنك الاستمتاع بالفيديوهات والموسيقى",
  "مشاركتها مع الأصدقاء والعائلة والعالم",
  "تحميل المحتوى الأصلي",
  "youtube is a video sharing service",
];

/**
 * Returns true if the text matches generic YouTube marketing / boilerplate copy.
 */
export function isGenericYouTubeDescription(text: string | null | undefined): boolean {
  if (!text) return true;
  const normalized = text.toLowerCase().trim();
  if (!normalized) return true;
  return GENERIC_YOUTUBE_DESCRIPTIONS.some((phrase) => normalized.includes(phrase));
}

const ytEmbedMemoCache = new Map<
  string,
  {
    videoId: string;
    embedUrl: string;
    canonicalUrl: string;
    isShort: boolean;
  } | null
>();
const MAX_YT_CACHE_SIZE = 500;

/**
 * Client & SSR safe helper that extracts a validated 11-char YouTube ID,
 * rejects any raw HTML/iframe markup, and returns the privacy-enhanced embed URL.
 * Employs in-memory calculation memoization to eliminate repeated parsing overhead.
 */
export function resolveSafeYouTubeEmbed(
  input?:
    | string
    | {
        youtubeUrl?: string | null;
        youtubeVideoId?: string | null;
        isShort?: boolean;
      }
    | null,
  explicitShortArg?: boolean | null
): {
  videoId: string;
  embedUrl: string;
  canonicalUrl: string;
  isShort: boolean;
} | null {
  if (!input) return null;
  const rawInput =
    typeof input === "string"
      ? input
      : input.youtubeUrl || input.youtubeVideoId || "";
  const explicitShort =
    explicitShortArg !== undefined && explicitShortArg !== null
      ? Boolean(explicitShortArg)
      : typeof input === "object" && input !== null && "isShort" in input && input.isShort !== undefined && input.isShort !== null
      ? Boolean(input.isShort)
      : false;

  if (!rawInput || typeof rawInput !== "string") return null;
  const raw = rawInput.trim();
  if (!raw || /[<>"'`\s]/.test(raw)) return null;

  const cacheKey = `${raw}::${explicitShort}`;
  if (ytEmbedMemoCache.has(cacheKey)) {
    return ytEmbedMemoCache.get(cacheKey) ?? null;
  }

  const storeAndReturn = (
    result: {
      videoId: string;
      embedUrl: string;
      canonicalUrl: string;
      isShort: boolean;
    } | null
  ) => {
    if (ytEmbedMemoCache.size >= MAX_YT_CACHE_SIZE) {
      const firstKey = ytEmbedMemoCache.keys().next().value;
      if (firstKey) ytEmbedMemoCache.delete(firstKey);
    }
    ytEmbedMemoCache.set(cacheKey, result);
    return result;
  };

  if (SAFE_YT_ID_REGEX.test(raw)) {
    return storeAndReturn({
      videoId: raw,
      embedUrl: `https://www.youtube-nocookie.com/embed/${raw}?enablejsapi=1&rel=0`,
      canonicalUrl: explicitShort
        ? `https://www.youtube.com/shorts/${raw}`
        : `https://www.youtube.com/watch?v=${raw}`,
      isShort: explicitShort,
    });
  }

  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return storeAndReturn(null);
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") return storeAndReturn(null);
  if (url.username || url.password) return storeAndReturn(null);

  const host = url.hostname.toLowerCase();
  if (!SAFE_YT_HOSTS.has(host)) return storeAndReturn(null);

  const segments = url.pathname.split("/").filter(Boolean);
  let candidate: string | undefined;
  let isShort = explicitShort;

  if (host === "youtu.be" || host === "www.youtu.be") {
    candidate = segments[0];
  } else if (segments[0] === "watch") {
    candidate = url.searchParams.get("v") ?? undefined;
  } else if (
    segments[0] &&
    ["embed", "shorts", "live", "v", "e"].includes(segments[0])
  ) {
    candidate = segments[1];
    if (segments[0] === "shorts" && explicitShortArg === undefined) {
      isShort = true;
    }
  }

  if (!candidate || !SAFE_YT_ID_REGEX.test(candidate)) return storeAndReturn(null);

  return storeAndReturn({
    videoId: candidate,
    embedUrl: `https://www.youtube-nocookie.com/embed/${candidate}?enablejsapi=1&rel=0`,
    canonicalUrl: isShort
      ? `https://www.youtube.com/shorts/${candidate}`
      : `https://www.youtube.com/watch?v=${candidate}`,
    isShort,
  });
}

export interface MetricItem {
  num: string;
  label: string;
}

export interface BentoCard {
  number: string;
  title: string;
  description: string;
  badge: string;
  iconName?: string;
}

export interface BlueprintContent {
  badge: string;
  title: string;
  description: string;
  image: string;
  altText: string;
}

export interface HeroManifestoContent {
  announcementBadge: string;
  editionBadge: string;
  stickyNote: string;
  headlinePart1: string;
  headlinePart2: string;
  starburstText: {
    top: string;
    middle: string;
    bottom: string;
  };
  introParagraph: string;
  primaryCtaText: string;
  secondaryCtaText: string;
  proofTagline?: string;
  performanceBadge?: string;
  partnersBadge?: string;
  partnersHeadlinePrefix?: string;
  partnersHeadlineHighlight?: string;
  metrics: MetricItem[];
  canvasHeader: string;
  canvasTag: string;
  heroImage: string;
  heroImageAlt: string;
}

export interface WhyUsTeaserContent {
  eyebrow: string;
  headline: string;
  exploreCtaText: string;
  bentoCards: BentoCard[];
  blueprint: BlueprintContent;
}

export type ServiceDisciplineCategory = "creative" | "events" | "production" | "delivery";

export interface ServiceDisciplineItem {
  id: string;
  number: string;
  tag: string;
  title: string;
  icon: string;
  category: ServiceDisciplineCategory;
  specs: string[];
  description: string;
  deliverables: string[];
  metrics: string;
}

export interface ServicesSectionContent {
  eyebrow: string;
  headlinePrefix: string;
  headlineHighlight: string;
  description: string;
  filterAllLabel: string;
  filterCreativeLabel: string;
  filterEventsLabel: string;
  filterProductionLabel: string;
  filterDeliveryLabel: string;
  cardCtaText: string;
  modalSelectCtaText: string;
  disciplines: ServiceDisciplineItem[];
  bannerEyebrow: string;
  bannerHeadlinePrefix: string;
  bannerHeadlineHighlight: string;
  bannerDescription: string;
  bannerCtaText: string;
}

export interface HomeShowcaseSectionContent {
  badge: string;
  headlinePrefix: string;
  headlineHighlight: string;
  description: string;
  viewAllCtaText: string;
  featuredEventBadge: string;
  youtubeButtonText: string;
  exploreGalleryCtaText: string;
  cardExploreText: string;
  mobileArchiveCtaText: string;
}

export interface ContactFormField {
  name: string;
  label: string;
  placeholder: string;
  type: "text" | "email" | "textarea" | "select";
  required?: boolean;
}

export interface ContactSectionContent {
  stageTag: string;
  headline: string;
  description: string;
  intakeLabel: string;
  intakeImage: string;
  intakeImageAlt: string;
  email: string;
  phone: string;
  studioLocations: string;
  submitButtonText: string;
  serviceOptions?: string[];
  formFields: ContactFormField[];
}

export interface WhyUsCapabilityCard {
  title: string;
  description: string;
  bullets: string[];
  icon?: string;
}

export interface WhyUsPageContent {
  sceneBadge: string;
  sceneTitle: string;
  statusBadge: string;
  heroHeadlineRow1: string;
  heroHeadlineRow2: string;
  roiBadge: string;
  contentCreationBadge: string;
  doodleStickers: string[];
  presentationTitle: string;
  presentationSubtitle: string;
  presentationImage: string;
  presentationImageAlt: string;
  metrics: MetricItem[];
  primaryCtaText?: string;
  secondaryCtaText?: string;
  easelTag?: string;
  directorNote?: string;
  tailoredStamp?: string;
  zeroTemplatesBadge?: string;
  matrixBadge?: string;
  matrixHeadlinePrefix?: string;
  matrixHeadlineHighlight?: string;
  matrixDescription?: string;
  capabilityCards?: WhyUsCapabilityCard[];
  calloutTag?: string;
  calloutHeadlinePrefix?: string;
  calloutHeadlineHighlight?: string;
  calloutDescription?: string;
  calloutPrimaryCta?: string;
  calloutSecondaryCta?: string;
}

export interface GalleryWorkflowStep {
  stepNumber: string;
  title: string;
  description: string;
}

export interface GalleryPageContent {
  heroBadge: string;
  headlinePart1: string;
  headlinePart2: string;
  heroDescription: string;
  heroTags: string[];
  filterAllLabel: string;
  filterConferencesLabel: string;
  filterBoothsLabel: string;
  filterBrandingLabel: string;
  gridEyebrow: string;
  gridHeadline: string;
  spotlightHeadline: string;
  spotlightTag: string;
  spotlightImage: string;
  spotlightImageAlt: string;
  approachBadge: string;
  quoteText: string;
  quoteAuthor: string;
  workflowSteps: GalleryWorkflowStep[];
  spotlightCtaText: string;
  ctaTag: string;
  ctaHeadlinePrefix: string;
  ctaHeadlineHighlight: string;
  ctaDescription: string;
  ctaPrimaryButtonText: string;
  ctaEmailPrefix: string;
}

export interface LayoutSectionContent {
  navHomeLabel: string;
  navWhyUsLabel: string;
  navServicesLabel: string;
  navGalleryLabel: string;
  navContactLabel: string;
  fullVaultCtaText: string;
  briefCtaText: string;
  footerCopyright: string;
  footerBrandTitle: string;
  footerBrandSubtitle: string;
}

export interface SiteContent {
  version: string;
  updatedAt: string;
  manifesto: HeroManifestoContent;
  whyUsTeaser: WhyUsTeaserContent;
  services: ServicesSectionContent;
  homeShowcase: HomeShowcaseSectionContent;
  contact: ContactSectionContent;
  whyUsPage: WhyUsPageContent;
  galleryPage: GalleryPageContent;
  layout: LayoutSectionContent;
}

export interface BilingualSiteContent {
  en: SiteContent;
  ar: SiteContent;
}

// ---------------------------------------------------------------------------
// Seasonal & Experience Site Modes (Christmas, Ramadan & New Year Themes)
// ---------------------------------------------------------------------------

export type SeasonalModeKey = "none" | "christmas" | "ramadan" | "new_year";

export type ChristmasSnowIntensity = "light" | "medium";
export type ChristmasLightsSize = "sm" | "md" | "lg";

export interface ChristmasModeConfig {
  enabled: boolean;
  snowfall: boolean;
  headerLights: boolean;
  lightsSize: ChristmasLightsSize;
  headerSnowCap: boolean;
  santaBackdrop: boolean;
  logoSantaHat: boolean;
  greetingBanner: boolean;
  snowIntensity: ChristmasSnowIntensity;
  greetingEn: string;
  greetingAr: string;
}

export interface RamadanModeConfig {
  enabled: boolean;
  hangingLanterns: boolean;
  goldenSparks: boolean;
  logoCrescent: boolean;
  greetingBanner: boolean;
  greetingEn: string;
  greetingAr: string;
}

export interface NewYearModeConfig {
  enabled: boolean;
  goldConfetti: boolean;
  headerSparkle: boolean;
  logoStarBadge: boolean;
  greetingBanner: boolean;
  yearLabel: string;
  greetingEn: string;
  greetingAr: string;
}

export interface SiteModesContent {
  activeMode: SeasonalModeKey;
  christmas: ChristmasModeConfig;
  ramadan: RamadanModeConfig;
  newYear: NewYearModeConfig;
  updatedAt?: string;
}

export const DEFAULT_CHRISTMAS_MODE_CONFIG: ChristmasModeConfig = {
  enabled: false,
  snowfall: true,
  headerLights: true,
  lightsSize: "md",
  headerSnowCap: true,
  santaBackdrop: true,
  logoSantaHat: true,
  greetingBanner: true,
  snowIntensity: "light",
  greetingEn: "Season's Greetings from Art Work — Wishing You a Bright & Creative Holiday!",
  greetingAr: "أطيب التمنيات بموسم أعياد سعيد وعام مليء بالإبداع من Art Work!",
};

export const DEFAULT_RAMADAN_MODE_CONFIG: RamadanModeConfig = {
  enabled: false,
  hangingLanterns: true,
  goldenSparks: true,
  logoCrescent: true,
  greetingBanner: true,
  greetingEn: "Ramadan Kareem from Art Work — Wishing You Peace, Warmth & Endless Inspiration!",
  greetingAr: "رمضان كريم من Art Work — كل عام وأنتم بخير وسعادة وإبداع!",
};

export const DEFAULT_NEW_YEAR_MODE_CONFIG: NewYearModeConfig = {
  enabled: false,
  goldConfetti: true,
  headerSparkle: true,
  logoStarBadge: true,
  greetingBanner: true,
  yearLabel: "2027",
  greetingEn: "Happy New Year from Art Work — Here's to Bold Ideas & Unforgettable Moments!",
  greetingAr: "عام جديد سعيد من Art Work — عام مليء بالنجاح والإبداع!",
};

export const DEFAULT_SITE_MODES: SiteModesContent = {
  activeMode: "none",
  christmas: DEFAULT_CHRISTMAS_MODE_CONFIG,
  ramadan: DEFAULT_RAMADAN_MODE_CONFIG,
  newYear: DEFAULT_NEW_YEAR_MODE_CONFIG,
};

// ---------------------------------------------------------------------------
// Client Inquiry & Lead Submission Types (Phase 08)
// ---------------------------------------------------------------------------

export type InquiryStatus = "pending" | "reviewed" | "contacted" | "archived";

export interface InquiryRecord {
  id: string;
  fullName: string;
  email: string;
  serviceType: string;
  brief: string;
  status: InquiryStatus;
  ipHash?: string;
  createdAt: string;
}

export interface LeadSubmissionPayload {
  fullName: string;
  email: string;
  serviceType: string;
  brief: string;
  _hp?: string; // Honeypot field (must remain empty)
  _ts?: number; // Millisecond timestamp when form opened (time-gate)
}

// ---------------------------------------------------------------------------
// Company & Partner Client Showcase Types
// ---------------------------------------------------------------------------

export type CompanyCategorySlug =
  | "all"
  | "pharma"
  | "entertainment"
  | "tech"
  | "real_estate"
  | "festivals"
  | "corporate";

export interface CompanyRecord {
  id: string;
  slug: string;
  name: string;
  logo: string;
  websiteUrl?: string;
  category: CompanyCategorySlug;
  description: string;
  highlight: string;
  order: number;
  featured?: boolean;
  isActive: boolean;
  /** Optional localized text overrides (e.g. Arabic `translations.ar`) */
  translations?: CompanyTranslationsMap;
  createdAt?: string;
  updatedAt?: string;
}

export interface DbCompanyRecord {
  id: string;
  slug: string;
  name: string;
  logo_url: string;
  website_url?: string | null;
  category: string;
  description: string;
  highlight: string;
  order_index: number;
  featured: boolean;
  is_active: boolean;
  translations?: CompanyTranslationsMap | null;
  created_at?: string;
  updated_at?: string;
}

export function mapDbCompanyToRecord(row: DbCompanyRecord): CompanyRecord {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    logo: row.logo_url,
    websiteUrl: row.website_url || undefined,
    category: (row.category as CompanyCategorySlug) || "corporate",
    description: row.description || "",
    highlight: row.highlight || "",
    order: row.order_index ?? 0,
    featured: Boolean(row.featured),
    isActive: Boolean(row.is_active),
    translations:
      row.translations && typeof row.translations === "object"
        ? row.translations
        : undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function pickLocalizedString(
  localized: string | null | undefined,
  fallback: string
): string {
  return typeof localized === "string" && localized.trim().length > 0
    ? localized.trim()
    : fallback;
}

function pickLocalizedOptionalString(
  localized: string | null | undefined,
  fallback: string | null | undefined
): string | null | undefined {
  if (typeof localized === "string" && localized.trim().length > 0) {
    return localized.trim();
  }
  return fallback;
}

function pickLocalizedArray(
  localized: string[] | undefined,
  fallback: string[]
): string[] {
  if (Array.isArray(localized)) {
    const cleaned = localized
      .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
      .map((item) => item.trim());
    if (cleaned.length > 0) return cleaned;
  }
  return fallback;
}

/**
 * Resolves a ProjectRecord into the requested locale ("en" or "ar"),
 * gracefully falling back field-by-field to English for any untranslated field.
 */
export function resolveLocalizedProject(
  project: ProjectRecord,
  locale: Locale
): ProjectRecord {
  if (locale !== "ar") return project;
  const ar = project.translations?.ar;
  if (!ar) return project;

  return {
    ...project,
    title: pickLocalizedString(ar.title, project.title),
    client: pickLocalizedString(ar.client, project.client),
    description: pickLocalizedString(ar.description, project.description),
    stamp: pickLocalizedString(ar.stamp, project.stamp),
    metaBadge: pickLocalizedString(ar.metaBadge, project.metaBadge),
    stats: pickLocalizedString(ar.stats, project.stats),
    statsSub: pickLocalizedString(ar.statsSub, project.statsSub),
    altText: pickLocalizedString(ar.altText, project.altText),
    specs: pickLocalizedArray(ar.specs, project.specs),
    tags: pickLocalizedArray(ar.tags, project.tags),
    youtubeTitle: pickLocalizedOptionalString(ar.youtubeTitle, project.youtubeTitle),
    youtubeDescription: pickLocalizedOptionalString(
      ar.youtubeDescription,
      project.youtubeDescription
    ),
    pdfTitle: pickLocalizedOptionalString(ar.pdfTitle, project.pdfTitle),
  };
}

/**
 * Resolves a CompanyRecord into the requested locale ("en" or "ar"),
 * gracefully falling back field-by-field to English for any untranslated field.
 */
export function resolveLocalizedCompany(
  company: CompanyRecord,
  locale: Locale
): CompanyRecord {
  if (locale !== "ar") return company;
  const ar = company.translations?.ar;
  if (!ar) return company;

  return {
    ...company,
    name: pickLocalizedString(ar.name, company.name),
    highlight: pickLocalizedString(ar.highlight, company.highlight),
    description: pickLocalizedString(ar.description, company.description),
  };
}

export const DEFAULT_COMPANIES: CompanyRecord[] = [
  {
    id: "comp-rameda",
    slug: "rameda-pharmaceuticals",
    name: "Rameda Pharmaceuticals",
    logo: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=300&auto=format&fit=crop&q=80",
    websiteUrl: "https://www.rameda.com",
    category: "pharma",
    highlight: "Annual Gathering & Production",
    description: "Annual corporate gathering with custom branded stage, LED choreographies, and arena live broadcast.",
    order: 1,
    featured: true,
    isActive: true,
  },
  {
    id: "comp-redbull",
    slug: "red-bull",
    name: "Red Bull",
    logo: "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=300&auto=format&fit=crop&q=80",
    websiteUrl: "https://www.redbull.com",
    category: "entertainment",
    highlight: "Kinetic Arena Activation",
    description: "High-voltage brand activations, customized kinetic truss motion, and extreme sporting soundscapes.",
    order: 2,
    featured: true,
    isActive: true,
  },
  {
    id: "comp-mdlbeast",
    slug: "mdlbeast",
    name: "MDLBEAST Soundstorm",
    logo: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&auto=format&fit=crop&q=80",
    websiteUrl: "https://www.mdlbeast.com",
    category: "festivals",
    highlight: "Mega Festival Scenography",
    description: "Multi-acre festival arenas with synced lasers, kinetic LED kinetic rings, and 120-cue accuracy.",
    order: 3,
    featured: true,
    isActive: true,
  },
  {
    id: "comp-vodafone",
    slug: "vodafone",
    name: "Vodafone",
    logo: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=300&auto=format&fit=crop&q=80",
    websiteUrl: "https://www.vodafone.com",
    category: "tech",
    highlight: "Telecom Keynote & Holographic Expo",
    description: "Ultra-wide panoramic LED displays, interactive experiential booths, and 5G network launch arenas.",
    order: 4,
    featured: true,
    isActive: true,
  },
  {
    id: "comp-emaar",
    slug: "emaar",
    name: "Emaar Properties",
    logo: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=300&auto=format&fit=crop&q=80",
    websiteUrl: "https://www.emaar.com",
    category: "real_estate",
    highlight: "Architectural Projection Mapping",
    description: "Luxury landmark unveilings with 4K laser projection mapping and synchronized symphonic light show.",
    order: 5,
    featured: true,
    isActive: true,
  },
  {
    id: "comp-spotify",
    slug: "spotify",
    name: "Spotify",
    logo: "https://images.unsplash.com/photo-1614680376593-902f749f7ffc?w=300&auto=format&fit=crop&q=80",
    websiteUrl: "https://www.spotify.com",
    category: "entertainment",
    highlight: "Live Fan Soundstage",
    description: "Custom experiential audio rooms, neon art installations, and creator awards soundstages.",
    order: 6,
    featured: true,
    isActive: true,
  },
  {
    id: "comp-novartis",
    slug: "novartis",
    name: "Novartis",
    logo: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80",
    websiteUrl: "https://www.novartis.com",
    category: "pharma",
    highlight: "Medical Innovation Summit",
    description: "Arena medical conferences with holographic 3D molecular visualization and VIP plenaries.",
    order: 7,
    featured: false,
    isActive: true,
  },
  {
    id: "comp-samsung",
    slug: "samsung",
    name: "Samsung",
    logo: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=300&auto=format&fit=crop&q=80",
    websiteUrl: "https://www.samsung.com",
    category: "tech",
    highlight: "Galaxy Global Unpack Booth",
    description: "Interactive curved display tunnels, tactile device testing zones, and robotic stage arms.",
    order: 8,
    featured: false,
    isActive: true,
  },
];

/** Approved Behance hostnames */
export const BEHANCE_HOSTS = new Set(["behance.net", "www.behance.net"]);

/**
 * Validates whether an input is a valid Behance project or profile URL.
 * Rejects raw HTML tags and unsafe schemes.
 */
export function isValidBehanceUrl(input: unknown): boolean {
  if (typeof input !== "string") return false;
  const raw = input.trim();
  if (!raw || /[<>"'`\s]/.test(raw)) return false;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    return BEHANCE_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

/** Approved Facebook video hostnames */
export const FACEBOOK_HOSTS = new Set([
  "facebook.com",
  "www.facebook.com",
  "web.facebook.com",
  "m.facebook.com",
  "fb.watch",
  "www.fb.watch",
]);

/**
 * Extracts a Facebook video URL if the input is an pasted <iframe> embed code snippet.
 * Otherwise returns the input string as-is.
 */
export function extractFacebookVideoUrlFromSnippet(input: unknown): string {
  if (typeof input !== "string") return "";
  const raw = input.trim();
  if (!raw) return "";

  if (/<iframe/i.test(raw)) {
    const srcMatch = raw.match(/src=["']([^"']+)["']/i);
    if (srcMatch && srcMatch[1]) {
      const src = srcMatch[1].replace(/&amp;/g, "&");
      try {
        const parsed = new URL(src);
        const hrefParam = parsed.searchParams.get("href");
        if (hrefParam) {
          return hrefParam.trim();
        }
        return parsed.toString();
      } catch {
        return src.trim();
      }
    }
  }

  return raw;
}

/**
 * Returns true if a Facebook URL is an unresolved share/short link
 * (/share/v/, /share/r/, /share/, or fb.watch) that requires backend redirect resolution
 * to play properly in Facebook's embedded video player.
 */
export function isUnresolvedFacebookShareUrl(input: unknown): boolean {
  if (typeof input !== "string") return false;
  const lower = input.toLowerCase();
  return (
    lower.includes("/share/r/") ||
    lower.includes("/share/v/") ||
    lower.includes("/share/") ||
    lower.includes("fb.watch")
  );
}

const fbEmbedMemoCache = new Map<
  string,
  {
    canonicalUrl: string;
    embedUrl: string;
    isReel: boolean;
  } | null
>();
const MAX_FB_CACHE_SIZE = 500;

/**
 * Pure, SSR & client-safe Facebook video embed resolver.
 * Parses Facebook watch links, reels, page videos, fb.watch, and share links,
 * rejects script injection and raw HTML tags, and constructs the official embed URL.
 * Employs in-memory LRU calculation cache to eliminate repeated regex and URL parsing overhead.
 */
export function resolveSafeFacebookEmbed(
  input?:
    | string
    | {
        facebookUrl?: string | null;
        facebook_url?: string | null;
        isShort?: boolean | null;
      }
    | null,
  explicitIsShort?: boolean | null
): {
  canonicalUrl: string;
  embedUrl: string;
  isReel: boolean;
} | null {
  if (!input) return null;
  const rawCandidate =
    typeof input === "string"
      ? input
      : input.facebookUrl || input.facebook_url || "";
  if (!rawCandidate || typeof rawCandidate !== "string") return null;

  const explicitShort =
    explicitIsShort !== undefined && explicitIsShort !== null
      ? Boolean(explicitIsShort)
      : typeof input === "object" && input !== null && "isShort" in input && input.isShort !== undefined && input.isShort !== null
      ? Boolean(input.isShort)
      : null;

  const cacheKey = `${rawCandidate}:::${explicitShort ?? "auto"}`;
  if (fbEmbedMemoCache.has(cacheKey)) {
    return fbEmbedMemoCache.get(cacheKey)!;
  }

  const raw = extractFacebookVideoUrlFromSnippet(rawCandidate).trim();
  if (!raw || /[<>"'`\s]/.test(raw)) {
    if (fbEmbedMemoCache.size >= MAX_FB_CACHE_SIZE) {
      const firstKey = fbEmbedMemoCache.keys().next().value;
      if (firstKey) fbEmbedMemoCache.delete(firstKey);
    }
    fbEmbedMemoCache.set(cacheKey, null);
    return null;
  }

  let url: URL;
  try {
    const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(raw);
    url = new URL(hasScheme ? raw : `https://${raw}`);
  } catch {
    if (fbEmbedMemoCache.size >= MAX_FB_CACHE_SIZE) {
      const firstKey = fbEmbedMemoCache.keys().next().value;
      if (firstKey) fbEmbedMemoCache.delete(firstKey);
    }
    fbEmbedMemoCache.set(cacheKey, null);
    return null;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    fbEmbedMemoCache.set(cacheKey, null);
    return null;
  }
  if (url.username || url.password) {
    fbEmbedMemoCache.set(cacheKey, null);
    return null;
  }

  const host = url.hostname.toLowerCase();
  if (!FACEBOOK_HOSTS.has(host)) {
    fbEmbedMemoCache.set(cacheKey, null);
    return null;
  }

  const path = url.pathname.toLowerCase();
  const inferredReel =
    path.includes("/reel/") ||
    path.includes("/reels/") ||
    path.includes("/share/r/");

  const isReel = explicitShort !== null ? explicitShort : inferredReel;

  const canonicalUrl = url.toString();
  const embedUrl = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
    canonicalUrl
  )}&show_text=0`;

  const result = {
    canonicalUrl,
    embedUrl,
    isReel,
  };

  if (fbEmbedMemoCache.size >= MAX_FB_CACHE_SIZE) {
    const firstKey = fbEmbedMemoCache.keys().next().value;
    if (firstKey) fbEmbedMemoCache.delete(firstKey);
  }
  fbEmbedMemoCache.set(cacheKey, result);

  return result;
}

/**
 * Validates whether an input is a valid Facebook video link.
 */
export function isValidFacebookVideoUrl(input: unknown): boolean {
  if (typeof input !== "string") return false;
  return resolveSafeFacebookEmbed(input) !== null;
}


export interface HomeShowcaseResolution {
  hasExplicitStarred: boolean;
  showcaseItems: ProjectRecord[];
  featuredVideos: ProjectRecord[];
  primaryVideo: ProjectRecord | null;
  secondaryVideos: ProjectRecord[];
  nonVideoItems: ProjectRecord[];
}

/**
 * Resolves the projects and YouTube/Facebook videos to showcase on the Home page (`/`).
 * - Prioritizes all published projects marked with ★ Star (`featured: true`), ordered by `order` ascending.
 * - Allows 1, 2, 3, or N starred videos to appear on the Home page without artificial truncation.
 * - Gracefully falls back to the top 3 published projects only when zero projects are starred.
 */
export function resolveHomeShowcaseItems(
  projects: ProjectRecord[]
): HomeShowcaseResolution {
  const published = (Array.isArray(projects) ? projects : [])
    .filter((p) => !p.status || p.status === "published")
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const starred = published.filter((p) => Boolean(p.featured));
  const hasExplicitStarred = starred.length > 0;
  const showcaseItems = hasExplicitStarred ? starred : published.slice(0, 3);

  const featuredVideos = showcaseItems.filter(
    (p) => resolveSafeYouTubeEmbed(p) !== null || resolveSafeFacebookEmbed(p) !== null
  );
  const nonVideoItems = showcaseItems.filter(
    (p) => resolveSafeYouTubeEmbed(p) === null && resolveSafeFacebookEmbed(p) === null
  );

  return {
    hasExplicitStarred,
    showcaseItems,
    featuredVideos,
    primaryVideo: featuredVideos[0] ?? null,
    secondaryVideos: featuredVideos.slice(1),
    nonVideoItems,
  };
}

// ============================================================================
// PHASE 05: SCROLLYTELLING & STAGE TRANSITION ENGINE
// ============================================================================

export type StageId =
  | "stage-01"
  | "stage-02"
  | "stage-03"
  | "stage-gallery"
  | "stage-04";

export const STAGE_ORDER: readonly StageId[] = [
  "stage-01",
  "stage-02",
  "stage-03",
  "stage-gallery",
  "stage-04",
] as const;

export const STAGE_HASH_MAP: Record<string, StageId> = {
  "stage-01": "stage-01",
  hero: "stage-01",
  home: "stage-01",
  "stage-02": "stage-02",
  "why-us": "stage-02",
  whyus: "stage-02",
  about: "stage-02",
  "stage-03": "stage-03",
  services: "stage-03",
  capabilities: "stage-03",
  "stage-gallery": "stage-gallery",
  gallery: "stage-gallery",
  showcase: "stage-gallery",
  work: "stage-gallery",
  portfolio: "stage-gallery",
  "stage-04": "stage-04",
  "brief-inquiry": "stage-04",
  contact: "stage-04",
  brief: "stage-04",
  intake: "stage-04",
};

/**
 * Normalizes URL hash string (e.g. "#stage-03", "#/services", "brief") into a canonical StageId.
 */
export function resolveHashToStage(hash?: string | null): StageId | null {
  if (!hash) return null;
  const clean = hash.replace(/^#\/?/, "").toLowerCase().trim();
  return STAGE_HASH_MAP[clean] ?? null;
}

/**
 * Returns the next stage in STAGE_ORDER, or the last stage if already at the boundary.
 */
export function getNextStage(current: StageId): StageId {
  const index = STAGE_ORDER.indexOf(current);
  if (index === -1 || index >= STAGE_ORDER.length - 1) {
    return STAGE_ORDER[STAGE_ORDER.length - 1];
  }
  return STAGE_ORDER[index + 1];
}

/**
 * Returns the previous stage in STAGE_ORDER, or the first stage if already at the boundary.
 */
export function getPrevStage(current: StageId): StageId {
  const index = STAGE_ORDER.indexOf(current);
  if (index <= 0) {
    return STAGE_ORDER[0];
  }
  return STAGE_ORDER[index - 1];
}

/**
 * Calculates current active stage given an array of section bounding box top offsets and viewport threshold.
 */
export function calculateActiveStageFromTops(
  sectionTops: { id: StageId; top: number }[],
  thresholdY: number
): StageId {
  let matched: StageId = STAGE_ORDER[0];
  for (const item of sectionTops) {
    if (item.top <= thresholdY) {
      matched = item.id;
    }
  }
  return matched;
}

// ============================================================================
// PHASE 06: GPU CANVAS PARTICLE STRUCT POOLING ENGINE (ZERO-GC)
// ============================================================================

export interface ParticleStruct {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  borderColor: string;
  alpha: number;
  life: number;
  maxLife: number;
}

export const DEFAULT_PARTICLE_POOL_SIZE = 120;

/**
 * Pre-allocates a fixed array of ParticleStruct items to completely eliminate heap allocation during animation.
 */
export function createParticlePool(size: number = DEFAULT_PARTICLE_POOL_SIZE): ParticleStruct[] {
  const count = Math.max(1, Math.floor(size));
  const pool: ParticleStruct[] = new Array(count);
  for (let i = 0; i < count; i++) {
    pool[i] = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 6,
      color: "#dcb858",
      borderColor: "#111111",
      alpha: 1,
      life: 0,
      maxLife: 24,
    };
  }
  return pool;
}

/**
 * Advances the life and physics of all active particles in the pool.
 * Automatically deactivates expired particles and returns the count of currently active particles.
 * If 0 is returned, the caller can put the requestAnimationFrame loop to sleep.
 */
export function updateParticlePool(pool: ParticleStruct[]): number {
  let currentlyActive = 0;
  for (let i = 0; i < pool.length; i++) {
    const p = pool[i];
    if (!p.active) continue;

    p.life++;
    if (p.life >= p.maxLife) {
      p.active = false;
      continue;
    }

    currentlyActive++;
    p.x += p.vx;
    p.y += p.vy;
    p.alpha = Math.max(0, 1 - p.life / p.maxLife);
  }
  return currentlyActive;
}

/**
 * Activates a particle in the pool at the given index, mutating the existing struct without allocating memory.
 * Returns the next circular pool index.
 */
export function spawnParticleInPool(
  pool: ParticleStruct[],
  index: number,
  params: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    maxLife: number;
    color?: string;
    borderColor?: string;
  }
): number {
  if (pool.length === 0) return 0;
  const safeIndex = index % pool.length;
  const p = pool[safeIndex];
  p.active = true;
  p.x = params.x;
  p.y = params.y;
  p.vx = params.vx;
  p.vy = params.vy;
  p.size = params.size;
  p.alpha = 1;
  p.life = 0;
  p.maxLife = Math.max(1, params.maxLife);
  p.color = params.color ?? "#dcb858";
  p.borderColor = params.borderColor ?? "#111111";

  return (safeIndex + 1) % pool.length;
}

// =============================================================================
// ANALYTICS, IP VISITOR TRACKING, MEDIA BUYING & SERVER ERROR MONITORING
// =============================================================================

export type VisitorEventType =
  | "page_view"
  | "whatsapp_click"
  | "phone_click"
  | "email_click"
  | "brief_submit"
  | "project_inspect"
  | "gallery_category_click"
  | "cta_click";

export type TrafficChannel =
  | "meta_ads"
  | "google_ads"
  | "tiktok_ads"
  | "linkedin_ads"
  | "snapchat_ads"
  | "social_organic"
  | "organic_search"
  | "referral"
  | "direct";

export type VisitorDeviceType = "desktop" | "mobile" | "tablet" | "bot";
export type ClickIdType = "fbclid" | "gclid" | "ttclid" | "li_fat_id" | "sclid";
export type MediaPlatform = "meta" | "google" | "tiktok" | "linkedin" | "snapchat" | "other";
export type MediaCampaignStatus = "active" | "paused" | "completed";
export type ServerErrorSource = "web" | "admin" | "api" | "client";
export type ServerErrorSeverity = "warning" | "error" | "critical";
export type AnalyticsRangeKey = "24h" | "7d" | "30d" | "90d" | "all";

export interface TrackingPixelsConfig {
  metaPixelId: string;
  ga4MeasurementId: string;
  gtmContainerId: string;
  tiktokPixelId: string;
  linkedinPartnerId: string;
  enabled: boolean;
  updatedAt?: string;
}

export const DEFAULT_TRACKING_PIXELS_CONFIG: TrackingPixelsConfig = {
  metaPixelId: "",
  ga4MeasurementId: "",
  gtmContainerId: "",
  tiktokPixelId: "",
  linkedinPartnerId: "",
  enabled: true,
};

export interface MediaCampaignRecord {
  id: string;
  name: string;
  platform: MediaPlatform;
  utmCampaign: string;
  landingPath: string;
  status: MediaCampaignStatus;
  currency: string;
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  targetLeads: number;
  notes: string;
  startDate?: string | null;
  endDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MediaCampaignWithAttribution extends MediaCampaignRecord {
  landedVisits: number;
  uniqueIps: number;
  whatsappClicks: number;
  briefSubmits: number;
  totalConversions: number;
  ctrPct: number;
  lpvRatePct: number;
  cvrPct: number;
  cpc: number;
  cpl: number;
}

export interface ServerErrorLogRecord {
  id: number;
  source: ServerErrorSource;
  severity: ServerErrorSeverity;
  route: string;
  method: string;
  statusCode: number;
  errorMessage: string;
  stackPreview?: string | null;
  visitorIp?: string | null;
  userAgent?: string | null;
  resolved: boolean;
  resolvedAt?: string | null;
  resolvedBy?: string | null;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface IpVisitorSummary {
  visitorIp: string;
  ipHash: string;
  country: string;
  city: string;
  deviceType: VisitorDeviceType;
  browser: string;
  channel: TrafficChannel;
  utmCampaign: string | null;
  pageViews: number;
  conversions: number;
  lastPath: string;
  firstSeen: string;
  lastSeen: string;
  isReturning: boolean;
  isSuspicious: boolean;
}

export interface ChannelBreakdownRow {
  channel: TrafficChannel;
  label: string;
  visits: number;
  uniqueIps: number;
  conversions: number;
  whatsappClicks: number;
  briefSubmits: number;
  cvrPct: number;
  sharePct: number;
}

export interface DailyAnalyticsPoint {
  date: string;
  pageViews: number;
  uniqueIps: number;
  conversions: number;
  errors: number;
}

export interface AnalyticsDashboardSummary {
  range: AnalyticsRangeKey;
  generatedAt: string;
  kpis: {
    totalPageViews: number;
    uniqueVisitorsByIp: number;
    returningVisitorsByIp: number;
    botHits: number;
    totalConversions: number;
    whatsappClicks: number;
    phoneEmailClicks: number;
    briefSubmissions: number;
    conversionRatePct: number;
    paidVisits: number;
    paidTrafficSharePct: number;
    totalAdSpend: number;
    totalAdBudget: number;
    blendedCpl: number;
    unresolvedErrors: number;
    criticalErrors: number;
    totalErrorsInRange: number;
    errorRatePct: number;
  };
  dailyTrend: DailyAnalyticsPoint[];
  channels: ChannelBreakdownRow[];
  campaigns: MediaCampaignWithAttribution[];
  untrackedUtmCampaigns: Array<{
    utmCampaign: string;
    channel: TrafficChannel;
    visits: number;
    uniqueIps: number;
    conversions: number;
    cvrPct: number;
  }>;
  topIps: IpVisitorSummary[];
  topPages: Array<{ path: string; views: number; uniqueIps: number; conversions: number }>;
  topCategories: Array<{ category: string; clicks: number; uniqueIps: number }>;
  countries: Array<{ country: string; visits: number; uniqueIps: number }>;
  devices: Array<{ device: VisitorDeviceType; count: number; sharePct: number }>;
  recentErrors: ServerErrorLogRecord[];
  pixels: TrackingPixelsConfig;
  botIps: Array<{
    visitorIp: string;
    country: string;
    hits: number;
    userAgent: string;
    lastPath: string;
    lastSeen: string;
  }>;
  historicalLeads: {
    totalAllTime: number;
    pending: number;
    contacted: number;
    resolved: number;
    byService: Array<{ serviceType: string; count: number }>;
    recent: Array<{
      id: string;
      fullName: string;
      serviceType: string;
      status: string;
      createdAt: string;
    }>;
  };
  portfolioInventory: {
    totalProjects: number;
    publishedProjects: number;
    featuredProjects: number;
    totalCompanies: number;
    byCategory: Array<{ category: string; count: number }>;
    storageBreakdown: {
      namecheapMediaUrls: number;
      supabaseStorageUrls: number;
      youtubeUrls: number;
      facebookUrls: number;
      pdfCount: number;
    };
  };
  serverActivity: {
    totalAuditLogs: number;
    recent: Array<{
      id: string;
      entityType: string;
      entityId: string;
      action: string;
      actorEmail: string;
      createdAt: string;
    }>;
  };
  dbTableCounts: {
    projects: number;
    companies: number;
    inquiries: number;
    visitorEvents: number;
    mediaCampaigns: number;
    serverErrors: number;
    auditLogs: number;
  };
}

