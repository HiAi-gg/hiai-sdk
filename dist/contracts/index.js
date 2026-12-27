import {
  FORMS_API_PREFIX2,
  FORM_TYPES2,
  FORM_HONEYPOT_FIELD2,
  FORM_CONSENT_FIELD2,
  INQUIRY_PROJECT_TYPES2,
  FORM_ERROR_CODES2,
  mapErrorCodeToI18nKey2,
  GOLDEN_CONTACT_SUBMIT2,
  MEDIA_API_PREFIX2,
  MEDIA_OBJECT_PREFIX_DEFAULT2,
  MEDIA_ENV_KEYS2,
  MEDIA_CONTRACT2,
  buildMediaObjectKey2,
  buildMediaUrl2,
  MEDIA_UPLOAD_PATH2,
  MEDIA_UPLOAD_MAX_BYTES2,
  MEDIA_ALLOWED_TYPES2,
  SITES_API_PREFIX2,
  HOMEPAGE_BLOCKS_API_PREFIX2,
  ARTICLES_API_PREFIX2,
  SITE_CONTENT_API_PREFIX2,
  TRANSLATIONS_API_PREFIX2,
  adaptLegacySiteSummary2,
  resolveCanonicalHost2,
  jsonLdWebSite2,
  jsonLdProduct2,
  jsonLdOrganization2,
  jsonLdVideoGame2,
  jsonLdArticle2,
  jsonLdNewsArticle2,
  jsonLdBreadcrumbList2,
  jsonLdFaqPage2,
  jsonLdItemList2,
  COOKIE_CONSENT_STORAGE_KEY2,
  COOKIE_CONSENT_EVENT2,
  COOKIE_CONSENT_VALUES2,
  isAnalyticsAllowed2,
  DEFAULT_LANGUAGE2,
  CANONICAL_LANGUAGE_CODES2,
  RTL_LANGUAGE_CODES2,
  TOP_WORLD_LANGUAGE_CODES2,
  TOP_WORLD_LANGUAGES2,
  LANGUAGE_ALIASES2,
  CANONICAL_LANGUAGES2,
  normalizeLanguageCode2,
  isRtlLanguage2,
  getLanguageDir2,
  langToOgLocale2,
  createT2,
  createSiteLanguageModel2,
  COMMERCE_API_PREFIX2,
  CART_API_PREFIX2,
  CART_ID_STORAGE_KEY2,
  PRODUCT_STATUSES2,
  INVENTORY_STATES2,
  COMMERCE_ERROR_CODES2,
  formatMoney2,
  cartItemCount2,
  cartSubtotal2,
  SEARCH_API_PREFIX2,
  SEARCH_HIT_TYPES2,
  EMPTY_SEARCH_RESULT2,
  CATALOGUE_API_PREFIX2,
  REGION_CODES2,
  EVIDENCE_LEVELS2,
  EVIDENCE_LEVEL_LABELS2,
  PRODUCT_CATEGORIES2,
  PRODUCT_CATEGORY_LABELS2,
  OFFER_AVAILABILITY2,
  REGION_PROFILES2,
  isRegionCode2,
  parseRegionCode2,
  evidenceLabel2,
  pickOfferForRegion2,
  formatCatalogueMoney2,
  PASSPORT_API_PREFIX2,
  WORLD_COUNTRY_TOTAL2,
  GEO_ENTITY_TYPES2,
  PLACE_STATUS_VALUES2,
  VISIT_SOURCES2,
  VISIT_VERIFICATIONS2,
  VISIT_VISIBILITIES2,
  MAP_LAYERS2,
  TIMEFRAME_KINDS2,
  SHARE_FORMATS2,
  SHARE_THEMES2,
  POLL_TYPES2,
  POLL_VOTES2,
  PASSPORT_ANALYTICS_EVENTS2,
  NOTE_MAX_LENGTH2,
  SCORE_MIN2,
  SCORE_MAX2,
  clampScore2,
  worldPercent2,
  sanitizePassportText2,
  isAffiliateClickVisitSignal2,
  confirmedVisitSignal2
} from "../chunk-pfhefrkd.js";
import {
  z2,
  RecognizedRoles2,
  JwtRoleSchema2,
  JwtPayloadSchema2,
  isRecognizedRole2,
  isNumericJwtSub2
} from "../chunk-4cab1kbc.js";
import {
  SDK_ERROR_CODES2,
  WEBS_STORE_ERROR_CODES2,
  SdkError2,
  isRetryableErrorCode2,
  mapHttpStatusToErrorCode2,
  isSdkError2,
  redactSensitive2,
  SiteIdSchema2,
  BindingEnvironmentSchema2,
  BindingStatusSchema2,
  SiteBindingSchema2,
  CreateBindingRequestSchema2,
  BindingLifecycleRequestSchema2,
  adaptLegacySiteId2,
  isSameSiteBindingScope2
} from "../chunk-hdz2rgvg.js";
import {
  HIAI_THEME_STORAGE_KEY2,
  HIAI_LANGUAGE_STORAGE_KEY2,
  THEME_MODES2,
  THEME_STYLES2,
  THEME_DENSITIES2,
  LAYOUT_WIDTHS2,
  CORNER_RADII2,
  MOTION_LEVELS2,
  COMPONENT_VARIANT_IDS2,
  SCROLLBAR_STYLES2,
  FONT_PRESET_IDS2,
  EMOJI_PACK_IDS2,
  FLOATING_DOCK_POSITIONS2,
  ThemePreferencesSchema2,
  BrandThemeDefaultsSchema2,
  VisitorThemePrefsSchema2,
  mergeBrandAndVisitorPrefs2,
  parseLegacyThemePrefsSafe2,
  validatePublishThemeConfig2,
  parseThemePreferencesCookie2,
  PREFERRED_DESIGN_STORAGE_KEY2,
  PREFERRED_LANGUAGE_STORAGE_KEY2,
  PREFERRED_DESIGN_COOKIE2,
  PREFERRED_LANGUAGE_COOKIE2,
  PREFERRED_REGION_STORAGE_KEY2,
  PREFERRED_REGION_COOKIE2,
  PREFERRED_DESIGN_COOKIE_ALIASES2,
  PREFERRED_LANGUAGE_COOKIE_ALIASES2,
  parseStoredDesign2,
  serializeStoredDesign2,
  pickCookie2,
  resolveVisitorPrefs2,
  STUDIO_SITES_API_PREFIX2,
  CreateSiteFromTemplateRequestSchema2,
  DuplicateSiteConfigSourceSchema2,
  DuplicateSiteConfigRequestSchema2,
  FORBIDDEN_DUPLICATE_FIELDS2,
  sanitizeDuplicatedSiteConfig2,
  StudioBlockSchema2,
  SaveDraftRequestSchema2,
  SaveDraftConflictSchema2,
  PublishSiteRequestSchema2,
  SiteRevisionSummarySchema2,
  RollbackSiteRequestSchema2,
  InMemoryIdempotencyStore2
} from "../chunk-tjrtg1s1.js";
import {
  EARTH_RADIUS_KM2,
  LonLatSchema2,
  MapProjectionSchema2,
  MapMarkerSchema2,
  MapRouteSchema2,
  MapRegionSchema2,
  MapViewportSchema2,
  GeodesicMeasureSchema2,
  geodesicDistanceKm2,
  geodesicAzimuthDeg2,
  geodesicLine2,
  geodesicMeasure2,
  densifyRoute2,
  geoCircle2,
  isOnFrontHemisphere2,
  formatCoords2,
  boundingBox2
} from "../chunk-fvd7qkmw.js";
import {
  STOREFRONT_CONTRACT_VERSION2,
  STOREFRONT_MARKETS2,
  StorefrontMarketSchema2,
  STOREFRONT_MARKET_DEFAULT_CURRENCIES2,
  parseStorefrontMarket2,
  adaptLegacyRegionToMarket2,
  MinorMoneySchema2,
  formatMinorMoney2,
  HotspotCoordsSchema2,
  StorefrontMediaSchema2,
  StorefrontOfferSchema2,
  StorefrontVariantSchema2,
  StorefrontLocalizedContentSchema2,
  StorefrontProductSchema2,
  StorefrontCollectionItemSchema2,
  StorefrontCollectionSchema2,
  StorefrontCatalogSnapshotSchema2,
  AdminRequestReceiptSchema2,
  OfferRedirectRequestSchema2,
  OfferRedirectResponseSchema2,
  collectionNeedsHotspotVerification2,
  TOUR_EVENT_ID_REGEX2,
  TOUR_DELIVERY_STATUSES2,
  TourDeliveryStatusSchema2,
  FORBIDDEN_BROWSER_CRM_FIELDS2,
  TourInquiryPayloadSchema2,
  validateBrowserTourInquiry2,
  TourInquiryReceiptSchema2,
  TourItineraryDaySchema2,
  TourItemSchema2
} from "../chunk-gq3383vc.js";
// src/contracts/mail.ts
var MAIL_ENV_KEYS = {
  apiUrl: "MAIL_API_URL",
  apiKey: "MAIL_API_KEY",
  timeoutMs: "MAIL_API_TIMEOUT_MS"
};
// src/contracts/env.ts
var SDK_ENV_KEYS = {
  publicApiUrl: "PUBLIC_API_URL",
  internalApiUrl: "INTERNAL_API_URL",
  jwtSecret: "JWT_SECRET",
  jwtIssuer: "JWT_ISSUER",
  jwtAudience: "JWT_AUDIENCE",
  stripeSecret: "STRIPE_SECRET_KEY",
  s3Endpoint: "S3_ENDPOINT",
  s3Bucket: "S3_BUCKET",
  s3AccessKey: "S3_ACCESS_KEY",
  s3SecretKey: "S3_SECRET_KEY",
  s3Region: "S3_REGION",
  s3ForcePathStyle: "S3_FORCE_PATH_STYLE",
  media: MEDIA_ENV_KEYS2,
  mail: MAIL_ENV_KEYS
};
// src/contracts/motion.ts
var REDUCED_MOTION_MEDIA_QUERY = "(prefers-reduced-motion: reduce)";
var UI_SOUNDS = ["click", "beep-low", "success"];
var COLOR_MODE_TRANSITION_MS = 520;
var COLOR_MODE_TRANSITION_NAME = "webs-color-mode";
function prefersReducedMotion(matchMedia = globalThis.matchMedia) {
  if (typeof matchMedia !== "function")
    return false;
  return matchMedia(REDUCED_MOTION_MEDIA_QUERY).matches;
}
// src/contracts/editorial.ts
var ARTICLE_BLOCK_TYPES = [
  "intro",
  "text",
  "heading",
  "quote",
  "image",
  "gallery",
  "video",
  "game",
  "note",
  "cta",
  "related",
  "paragraph",
  "figure",
  "pullquote",
  "fact_callout",
  "editorial_opinion",
  "unverified_claim",
  "source_quote",
  "technical_explanation",
  "practical_takeaway",
  "specification_table",
  "diagram",
  "code_snippet",
  "source_list",
  "lead",
  "image_pair",
  "caption",
  "product_group",
  "look",
  "brand_reference",
  "numbered_list",
  "divider",
  "full_bleed",
  "editorial_note"
];
var ARTICLE_API_PREFIX = "/api/v1/articles";
// src/contracts/affiliate.ts
var AFFILIATE_API_PREFIX = "/api/v1/affiliate";
var AFFILIATE_PLACEMENTS = [
  "home_pick",
  "discover_row",
  "product_hero",
  "product_retailer",
  "guide_matrix",
  "guide_nomination",
  "ingredient_related",
  "search_hit",
  "stack_drawer",
  "sticky_bar",
  "look_hotspot",
  "look_alternative",
  "story_inline",
  "find_card",
  "brand_product",
  "feed_card"
];
var DEFAULT_AFFILIATE_DISCLOSURE = "Links may earn a small affiliate commission at no extra cost to you. Recommendations stay independent.";
var AFFILIATE_GO_PREFIX = "/go";
function isOfferExpired(expiresAt, now = new Date) {
  if (!expiresAt)
    return false;
  const end = new Date(expiresAt);
  if (Number.isNaN(end.getTime()))
    return false;
  return end.getTime() <= now.getTime();
}
// src/contracts/filters.ts
function splitList(value) {
  return value.split(",").map((part) => part.trim()).filter(Boolean);
}
function parseFilterQuery(search, keys) {
  const params = typeof search === "string" ? new URLSearchParams(search.replace(/^\?/, "")) : search;
  const out = {};
  for (const key of keys) {
    const raw = params.get(key);
    if (!raw)
      continue;
    const list = splitList(raw);
    out[key] = list.length > 1 ? list : list[0];
  }
  return out;
}
function serializeFilterQuery(filters) {
  const params = new URLSearchParams;
  const keys = Object.keys(filters).sort();
  for (const key of keys) {
    const value = filters[key];
    if (value == null || value === "" || value === "all")
      continue;
    if (Array.isArray(value)) {
      const cleaned = value.map((item) => item.trim()).filter(Boolean);
      if (!cleaned.length)
        continue;
      params.set(key, cleaned.join(","));
    } else {
      params.set(key, value);
    }
  }
  return params.toString();
}
function toggleFilterValue(current, next, allValue = "all") {
  if (next === allValue)
    return allValue;
  const list = Array.isArray(current) ? [...current] : current && current !== allValue ? [current] : [];
  const idx = list.indexOf(next);
  if (idx >= 0)
    list.splice(idx, 1);
  else
    list.push(next);
  if (!list.length)
    return allValue;
  return list.length === 1 ? list[0] : list;
}
function filterList(value) {
  if (!value || value === "all")
    return [];
  return Array.isArray(value) ? value : [value];
}
function parseListQuery(search, filterKeys, defaults = {}) {
  const params = typeof search === "string" ? new URLSearchParams(search.replace(/^\?/, "")) : search;
  const rawPage = Number.parseInt(params.get("page") ?? "", 10);
  const rawLimit = Number.parseInt(params.get("limit") ?? "", 10);
  const maxLimit = defaults.maxLimit ?? 100;
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : defaults.page ?? 1;
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, maxLimit) : defaults.limit ?? 20;
  const q = params.get("q")?.trim() || undefined;
  const sort = params.get("sort")?.trim() || defaults.sort;
  return {
    q,
    page,
    limit,
    sort,
    filters: parseFilterQuery(params, filterKeys)
  };
}
function serializeListQuery(query) {
  const params = new URLSearchParams;
  if (query.q && query.q.trim())
    params.set("q", query.q.trim());
  if (query.page && query.page > 1)
    params.set("page", String(Math.floor(query.page)));
  if (query.limit && query.limit > 0)
    params.set("limit", String(Math.floor(query.limit)));
  if (query.sort && query.sort.trim())
    params.set("sort", query.sort.trim());
  if (query.filters) {
    const filterParams = new URLSearchParams(serializeFilterQuery(query.filters));
    for (const [k, v] of filterParams.entries()) {
      params.set(k, v);
    }
  }
  return params.toString();
}
function createEmptyListResult(query) {
  return {
    items: [],
    pagination: {
      page: query.page,
      limit: query.limit,
      total: 0,
      totalPages: 0,
      hasNext: false,
      hasPrev: query.page > 1
    },
    query
  };
}
// src/contracts/templates.ts
import { z } from "zod";
var TEMPLATE_KINDS = [
  "storefront",
  "directory-local",
  "directory-resource",
  "travel-agency",
  "personal",
  "landing"
];
var TemplateKindSchema = z.enum(TEMPLATE_KINDS);
var TemplateRouteSchema = z.object({
  path: z.string().min(1),
  pageType: z.string().min(1),
  required: z.boolean().default(true)
});
var TemplateThemePresetSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  mode: z.enum(THEME_MODES2),
  style: z.enum(THEME_STYLES2),
  palette: z.string().min(1),
  font: z.enum(FONT_PRESET_IDS2)
});
var TemplateManifestSchema = z.object({
  id: z.string().min(1),
  version: z.string().min(1),
  kind: TemplateKindSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  compatibleRendererVersions: z.array(z.string().min(1)).min(1),
  routes: z.array(TemplateRouteSchema).min(1),
  allowedBlockTypes: z.array(z.string().min(1)).min(1),
  blockVariants: z.record(z.string(), z.array(z.string().min(1))),
  requiredFields: z.array(z.string().min(1)),
  capabilities: z.array(z.string().min(1)),
  themePresets: z.array(TemplateThemePresetSchema),
  initialSettings: z.record(z.string(), z.unknown())
});
var UNSAFE_EXEC_PATTERNS = [
  { label: "script tag", re: /<\s*script\b/i },
  { label: "javascript: URL", re: /javascript\s*:/i },
  { label: "inline event handler", re: /\bon[a-z]+\s*=/i },
  { label: "eval() call", re: /\beval\s*\(/i },
  { label: "new Function()", re: /\bnew\s+Function\s*\(/i },
  { label: "template exec expression", re: /\$\{[^}]+\}/ }
];
function scanForUnsafeValues(value, path, issues, depth = 0) {
  if (depth > 20) {
    issues.push({ path, message: "Manifest nesting depth exceeded maximum (20)", code: "MAX_DEPTH" });
    return;
  }
  if (typeof value === "function") {
    issues.push({ path, message: "Functions are forbidden in data-only template manifests", code: "FUNCTION_FORBIDDEN" });
    return;
  }
  if (typeof value === "symbol" || typeof value === "bigint") {
    issues.push({ path, message: `Unsupported non-JSON value type: ${typeof value}`, code: "NON_JSON_VALUE" });
    return;
  }
  if (typeof value === "string") {
    for (const p of UNSAFE_EXEC_PATTERNS) {
      if (p.re.test(value)) {
        issues.push({ path, message: `Unsafe executable content detected (${p.label})`, code: "UNSAFE_STRING" });
        break;
      }
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, idx) => scanForUnsafeValues(item, `${path}[${idx}]`, issues, depth + 1));
    return;
  }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      const nextPath = path ? `${path}.${k}` : k;
      scanForUnsafeValues(v, nextPath, issues, depth + 1);
    }
  }
}
function assertSafeTemplateManifest(input) {
  const issues = [];
  scanForUnsafeValues(input, "", issues);
  if (issues.length > 0) {
    throw new SdkError2({
      code: "validation",
      apiCode: "VALIDATION_FAILED",
      message: `Template manifest contains forbidden executable data at ${issues[0].path || "root"}: ${issues[0].message}`,
      issues
    });
  }
  const parsed = TemplateManifestSchema.safeParse(input);
  if (!parsed.success) {
    const zodIssues = parsed.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
      code: issue.code
    }));
    throw new SdkError2({
      code: "validation",
      apiCode: "VALIDATION_FAILED",
      message: `Invalid template manifest: ${zodIssues[0]?.message ?? "schema mismatch"}`,
      issues: zodIssues
    });
  }
  return parsed.data;
}
// src/contracts/domains.ts
import { z as z3 } from "zod";
var DOMAIN_STAGES = ["ownership", "dns", "route", "tls", "project_check"];
var DomainStageSchema = z3.enum(DOMAIN_STAGES);
var DOMAIN_STAGE_STATUSES = ["pending", "in_progress", "verified", "failed", "unlinked"];
var DomainStageStatusSchema = z3.enum(DOMAIN_STAGE_STATUSES);
var DomainStageDetailSchema = z3.object({
  status: DomainStageStatusSchema,
  checkedAt: z3.string().optional(),
  message: z3.string().optional(),
  retryable: z3.boolean().optional()
});
var SuggestedDnsRecordSchema = z3.object({
  type: z3.enum(["TXT", "A", "AAAA", "CNAME"]),
  host: z3.string().min(1),
  value: z3.string().min(1),
  purpose: z3.enum(["ownership", "root", "www"])
});
var DomainVerificationStateSchema = z3.object({
  domain: z3.string().min(1),
  siteId: SiteIdSchema2,
  projectId: z3.string().min(1),
  status: DomainStageStatusSchema,
  stages: z3.object({
    ownership: DomainStageDetailSchema,
    dns: DomainStageDetailSchema,
    route: DomainStageDetailSchema,
    tls: DomainStageDetailSchema,
    project_check: DomainStageDetailSchema
  }),
  failedStage: DomainStageSchema.nullable().optional(),
  retryable: z3.boolean(),
  checkedAt: z3.string().min(1),
  operationId: z3.string().min(1),
  suggestedDnsRecords: z3.array(SuggestedDnsRecordSchema).default([])
});
var FORBIDDEN_DOMAIN_SECRET_KEY_RE = /secret|token|api[-_]?key|password|private[-_]?key|credential|internal[-_]?ip|origin[-_]?ip|host[-_]?ip/i;
function isPrivateOrLoopbackIp(value) {
  const v = value.trim();
  return /^127\./.test(v) || /^10\./.test(v) || /^192\.168\./.test(v) || /^172\.(1[6-9]|2\d|3[01])\./.test(v) || /^0\./.test(v) || v === "::1" || v.toLowerCase().startsWith("fc") || v.toLowerCase().startsWith("fd");
}
function sanitizeDomainVerification(raw) {
  const clean = {};
  for (const [k, v] of Object.entries(raw)) {
    if (FORBIDDEN_DOMAIN_SECRET_KEY_RE.test(k))
      continue;
    clean[k] = v;
  }
  if (Array.isArray(clean.suggestedDnsRecords)) {
    clean.suggestedDnsRecords = clean.suggestedDnsRecords.filter((rec) => {
      if (!rec || typeof rec !== "object")
        return false;
      const r = rec;
      if ((r.type === "A" || r.type === "AAAA") && typeof r.value === "string" && isPrivateOrLoopbackIp(r.value)) {
        return false;
      }
      return true;
    });
  }
  return DomainVerificationStateSchema.parse(clean);
}
// src/contracts/directory.ts
import { z as z4 } from "zod";
var INTAKE_STATUSES = ["open", "closing_soon", "closed", "rolling", "unknown"];
var IntakeStatusSchema = z4.enum(INTAKE_STATUSES);
var DirectoryContactsSchema = z4.object({
  phone: z4.string().optional(),
  email: z4.string().optional(),
  website: z4.string().optional(),
  whatsapp: z4.string().optional(),
  address: z4.string().optional()
});
var LocalBusinessEntrySchema = z4.object({
  id: z4.string().min(1),
  slug: z4.string().min(1),
  name: z4.string().min(1),
  category: z4.string().min(1),
  country: z4.string().min(2).max(2),
  region: z4.string().optional(),
  city: z4.string().min(1),
  languages: z4.array(z4.string().min(2).max(12)).default([]),
  contacts: DirectoryContactsSchema.default({}),
  geo: z4.object({
    lat: z4.number().min(-90).max(90),
    lon: z4.number().min(-180).max(180)
  }).optional(),
  summary: z4.string().optional(),
  verifiedAt: z4.string().min(1),
  status: z4.enum(["active", "pending_review", "archived"]).default("active")
});
var ResourceEntrySchema = z4.object({
  id: z4.string().min(1),
  slug: z4.string().min(1),
  title: z4.string().min(1),
  resourceType: z4.string().min(1),
  terms: z4.string().min(1),
  region: z4.string().min(1),
  costLabel: z4.string().optional(),
  benefitLabel: z4.string().optional(),
  deadlineAt: z4.string().nullable(),
  intakeStatus: IntakeStatusSchema,
  sourceName: z4.string().min(1),
  sourceUrl: z4.string().min(1),
  applyUrl: z4.string().optional(),
  summary: z4.string().optional(),
  verifiedAt: z4.string().min(1)
});
function canApplyToResource(entry, now = new Date) {
  if (entry.intakeStatus === "closed" || entry.intakeStatus === "unknown")
    return false;
  if (entry.deadlineAt) {
    const deadline = new Date(entry.deadlineAt);
    if (!Number.isNaN(deadline.getTime()) && deadline.getTime() < now.getTime()) {
      return false;
    }
  }
  return entry.intakeStatus === "open" || entry.intakeStatus === "closing_soon" || entry.intakeStatus === "rolling";
}
// src/contracts/discover.ts
import { z as z5 } from "zod";
var DiscoverScreenshotSchema = z5.object({
  device: z5.enum(["phone", "desktop"]),
  url: z5.string().min(1),
  alt: z5.string().min(1),
  caption: z5.string().min(1),
  platform: z5.string().optional(),
  source: z5.string().optional(),
  rightsNote: z5.string().optional()
});
var DiscoverItemSchema = z5.object({
  id: z5.string().min(1),
  slug: z5.string().min(1),
  kind: z5.enum(["website", "app"]),
  curationStatus: z5.enum(["directory", "selected", "best"]).default("directory"),
  isOwnProject: z5.boolean().default(false),
  title: z5.string().min(1),
  originalUrl: z5.string().min(1),
  reviewedAt: z5.string().min(1),
  editorBadge: z5.string().optional(),
  summary: z5.string().min(1),
  audience: z5.string().optional(),
  taskSolved: z5.string().optional(),
  whatWorks: z5.array(z5.string()).default([]),
  limitation: z5.string().optional(),
  verdict: z5.string().optional(),
  coverImage: z5.string().min(1),
  screenshots: z5.array(DiscoverScreenshotSchema).default([]),
  alternatives: z5.array(z5.string()).default([]),
  locale: z5.string().min(2).max(12).default("en"),
  linkedTemplateId: z5.string().optional(),
  linkedBlockId: z5.string().optional(),
  tags: z5.array(z5.string()).default([])
});
var DiscoverCollectionSchema = z5.object({
  id: z5.string().min(1),
  slug: z5.string().min(1),
  title: z5.string().min(1),
  description: z5.string().min(1),
  takeaway: z5.string().optional(),
  itemIds: z5.array(z5.string().min(1)).default([])
});
// src/contracts/compatibility.ts
var SDK_COMPATIBILITY_MATRIX = Object.freeze({
  sdkVersion: "1.8.0",
  projectMachineWire: "0.1.0",
  storefrontContract: "webs-store/1",
  compatibleUiRange: ">=1.8.0 <2.0.0",
  supportedApiPrefixes: Object.freeze({
    legacySites: "/api/v1/sites",
    studioSites: "/api/sites",
    forms: "/api/v1/forms",
    commerce: "/api/v1/commerce",
    adminStorefront: "/api/integrations/webs/v1"
  }),
  supportedMarkets: Object.freeze(["eu", "gb", "ca", "us", "br"]),
  supportedThemeStyles: Object.freeze([
    "hiai",
    "glass",
    "material",
    "minimal",
    "brutal",
    "editorial",
    "cyber",
    "pop",
    "chamfer",
    "clay",
    "wire"
  ])
});
export {
  AFFILIATE_API_PREFIX,
  AFFILIATE_GO_PREFIX,
  AFFILIATE_PLACEMENTS,
  ARTICLES_API_PREFIX2 as ARTICLES_API_PREFIX,
  ARTICLE_API_PREFIX,
  ARTICLE_BLOCK_TYPES,
  AdminRequestReceiptSchema2 as AdminRequestReceiptSchema,
  BindingEnvironmentSchema2 as BindingEnvironmentSchema,
  BindingLifecycleRequestSchema2 as BindingLifecycleRequestSchema,
  BindingStatusSchema2 as BindingStatusSchema,
  BrandThemeDefaultsSchema2 as BrandThemeDefaultsSchema,
  CANONICAL_LANGUAGES2 as CANONICAL_LANGUAGES,
  CANONICAL_LANGUAGE_CODES2 as CANONICAL_LANGUAGE_CODES,
  CART_API_PREFIX2 as CART_API_PREFIX,
  CART_ID_STORAGE_KEY2 as CART_ID_STORAGE_KEY,
  CATALOGUE_API_PREFIX2 as CATALOGUE_API_PREFIX,
  COLOR_MODE_TRANSITION_MS,
  COLOR_MODE_TRANSITION_NAME,
  COMMERCE_API_PREFIX2 as COMMERCE_API_PREFIX,
  COMMERCE_ERROR_CODES2 as COMMERCE_ERROR_CODES,
  COMPONENT_VARIANT_IDS2 as COMPONENT_VARIANT_IDS,
  COOKIE_CONSENT_EVENT2 as COOKIE_CONSENT_EVENT,
  COOKIE_CONSENT_STORAGE_KEY2 as COOKIE_CONSENT_STORAGE_KEY,
  COOKIE_CONSENT_VALUES2 as COOKIE_CONSENT_VALUES,
  CORNER_RADII2 as CORNER_RADII,
  CreateBindingRequestSchema2 as CreateBindingRequestSchema,
  CreateSiteFromTemplateRequestSchema2 as CreateSiteFromTemplateRequestSchema,
  DEFAULT_AFFILIATE_DISCLOSURE,
  DEFAULT_LANGUAGE2 as DEFAULT_LANGUAGE,
  DOMAIN_STAGES,
  DOMAIN_STAGE_STATUSES,
  DirectoryContactsSchema,
  DiscoverCollectionSchema,
  DiscoverItemSchema,
  DiscoverScreenshotSchema,
  DomainStageDetailSchema,
  DomainStageSchema,
  DomainStageStatusSchema,
  DomainVerificationStateSchema,
  DuplicateSiteConfigRequestSchema2 as DuplicateSiteConfigRequestSchema,
  DuplicateSiteConfigSourceSchema2 as DuplicateSiteConfigSourceSchema,
  EARTH_RADIUS_KM2 as EARTH_RADIUS_KM,
  EMOJI_PACK_IDS2 as EMOJI_PACK_IDS,
  EMPTY_SEARCH_RESULT2 as EMPTY_SEARCH_RESULT,
  EVIDENCE_LEVELS2 as EVIDENCE_LEVELS,
  EVIDENCE_LEVEL_LABELS2 as EVIDENCE_LEVEL_LABELS,
  FLOATING_DOCK_POSITIONS2 as FLOATING_DOCK_POSITIONS,
  FONT_PRESET_IDS2 as FONT_PRESET_IDS,
  FORBIDDEN_BROWSER_CRM_FIELDS2 as FORBIDDEN_BROWSER_CRM_FIELDS,
  FORBIDDEN_DUPLICATE_FIELDS2 as FORBIDDEN_DUPLICATE_FIELDS,
  FORMS_API_PREFIX2 as FORMS_API_PREFIX,
  FORM_CONSENT_FIELD2 as FORM_CONSENT_FIELD,
  FORM_ERROR_CODES2 as FORM_ERROR_CODES,
  FORM_HONEYPOT_FIELD2 as FORM_HONEYPOT_FIELD,
  FORM_TYPES2 as FORM_TYPES,
  GEO_ENTITY_TYPES2 as GEO_ENTITY_TYPES,
  GOLDEN_CONTACT_SUBMIT2 as GOLDEN_CONTACT_SUBMIT,
  GeodesicMeasureSchema2 as GeodesicMeasureSchema,
  HIAI_LANGUAGE_STORAGE_KEY2 as HIAI_LANGUAGE_STORAGE_KEY,
  HIAI_THEME_STORAGE_KEY2 as HIAI_THEME_STORAGE_KEY,
  HOMEPAGE_BLOCKS_API_PREFIX2 as HOMEPAGE_BLOCKS_API_PREFIX,
  HotspotCoordsSchema2 as HotspotCoordsSchema,
  INQUIRY_PROJECT_TYPES2 as INQUIRY_PROJECT_TYPES,
  INTAKE_STATUSES,
  INVENTORY_STATES2 as INVENTORY_STATES,
  InMemoryIdempotencyStore2 as InMemoryIdempotencyStore,
  IntakeStatusSchema,
  JwtPayloadSchema2 as JwtPayloadSchema,
  JwtRoleSchema2 as JwtRoleSchema,
  LANGUAGE_ALIASES2 as LANGUAGE_ALIASES,
  LAYOUT_WIDTHS2 as LAYOUT_WIDTHS,
  LocalBusinessEntrySchema,
  LonLatSchema2 as LonLatSchema,
  MAIL_ENV_KEYS,
  MAP_LAYERS2 as MAP_LAYERS,
  MEDIA_ALLOWED_TYPES2 as MEDIA_ALLOWED_TYPES,
  MEDIA_API_PREFIX2 as MEDIA_API_PREFIX,
  MEDIA_CONTRACT2 as MEDIA_CONTRACT,
  MEDIA_ENV_KEYS2 as MEDIA_ENV_KEYS,
  MEDIA_OBJECT_PREFIX_DEFAULT2 as MEDIA_OBJECT_PREFIX_DEFAULT,
  MEDIA_UPLOAD_MAX_BYTES2 as MEDIA_UPLOAD_MAX_BYTES,
  MEDIA_UPLOAD_PATH2 as MEDIA_UPLOAD_PATH,
  MOTION_LEVELS2 as MOTION_LEVELS,
  MapMarkerSchema2 as MapMarkerSchema,
  MapProjectionSchema2 as MapProjectionSchema,
  MapRegionSchema2 as MapRegionSchema,
  MapRouteSchema2 as MapRouteSchema,
  MapViewportSchema2 as MapViewportSchema,
  MinorMoneySchema2 as MinorMoneySchema,
  NOTE_MAX_LENGTH2 as NOTE_MAX_LENGTH,
  OFFER_AVAILABILITY2 as OFFER_AVAILABILITY,
  OfferRedirectRequestSchema2 as OfferRedirectRequestSchema,
  OfferRedirectResponseSchema2 as OfferRedirectResponseSchema,
  PASSPORT_ANALYTICS_EVENTS2 as PASSPORT_ANALYTICS_EVENTS,
  PASSPORT_API_PREFIX2 as PASSPORT_API_PREFIX,
  PLACE_STATUS_VALUES2 as PLACE_STATUS_VALUES,
  POLL_TYPES2 as POLL_TYPES,
  POLL_VOTES2 as POLL_VOTES,
  PREFERRED_DESIGN_COOKIE2 as PREFERRED_DESIGN_COOKIE,
  PREFERRED_DESIGN_COOKIE_ALIASES2 as PREFERRED_DESIGN_COOKIE_ALIASES,
  PREFERRED_DESIGN_STORAGE_KEY2 as PREFERRED_DESIGN_STORAGE_KEY,
  PREFERRED_LANGUAGE_COOKIE2 as PREFERRED_LANGUAGE_COOKIE,
  PREFERRED_LANGUAGE_COOKIE_ALIASES2 as PREFERRED_LANGUAGE_COOKIE_ALIASES,
  PREFERRED_LANGUAGE_STORAGE_KEY2 as PREFERRED_LANGUAGE_STORAGE_KEY,
  PREFERRED_REGION_COOKIE2 as PREFERRED_REGION_COOKIE,
  PREFERRED_REGION_STORAGE_KEY2 as PREFERRED_REGION_STORAGE_KEY,
  PRODUCT_CATEGORIES2 as PRODUCT_CATEGORIES,
  PRODUCT_CATEGORY_LABELS2 as PRODUCT_CATEGORY_LABELS,
  PRODUCT_STATUSES2 as PRODUCT_STATUSES,
  PublishSiteRequestSchema2 as PublishSiteRequestSchema,
  REDUCED_MOTION_MEDIA_QUERY,
  REGION_CODES2 as REGION_CODES,
  REGION_PROFILES2 as REGION_PROFILES,
  RTL_LANGUAGE_CODES2 as RTL_LANGUAGE_CODES,
  RecognizedRoles2 as RecognizedRoles,
  ResourceEntrySchema,
  RollbackSiteRequestSchema2 as RollbackSiteRequestSchema,
  SCORE_MAX2 as SCORE_MAX,
  SCORE_MIN2 as SCORE_MIN,
  SCROLLBAR_STYLES2 as SCROLLBAR_STYLES,
  SDK_COMPATIBILITY_MATRIX,
  SDK_ENV_KEYS,
  SDK_ERROR_CODES2 as SDK_ERROR_CODES,
  SEARCH_API_PREFIX2 as SEARCH_API_PREFIX,
  SEARCH_HIT_TYPES2 as SEARCH_HIT_TYPES,
  SHARE_FORMATS2 as SHARE_FORMATS,
  SHARE_THEMES2 as SHARE_THEMES,
  SITES_API_PREFIX2 as SITES_API_PREFIX,
  SITE_CONTENT_API_PREFIX2 as SITE_CONTENT_API_PREFIX,
  STOREFRONT_CONTRACT_VERSION2 as STOREFRONT_CONTRACT_VERSION,
  STOREFRONT_MARKETS2 as STOREFRONT_MARKETS,
  STOREFRONT_MARKET_DEFAULT_CURRENCIES2 as STOREFRONT_MARKET_DEFAULT_CURRENCIES,
  STUDIO_SITES_API_PREFIX2 as STUDIO_SITES_API_PREFIX,
  SaveDraftConflictSchema2 as SaveDraftConflictSchema,
  SaveDraftRequestSchema2 as SaveDraftRequestSchema,
  SdkError2 as SdkError,
  SiteBindingSchema2 as SiteBindingSchema,
  SiteIdSchema2 as SiteIdSchema,
  SiteRevisionSummarySchema2 as SiteRevisionSummarySchema,
  StorefrontCatalogSnapshotSchema2 as StorefrontCatalogSnapshotSchema,
  StorefrontCollectionItemSchema2 as StorefrontCollectionItemSchema,
  StorefrontCollectionSchema2 as StorefrontCollectionSchema,
  StorefrontLocalizedContentSchema2 as StorefrontLocalizedContentSchema,
  StorefrontMarketSchema2 as StorefrontMarketSchema,
  StorefrontMediaSchema2 as StorefrontMediaSchema,
  StorefrontOfferSchema2 as StorefrontOfferSchema,
  StorefrontProductSchema2 as StorefrontProductSchema,
  StorefrontVariantSchema2 as StorefrontVariantSchema,
  StudioBlockSchema2 as StudioBlockSchema,
  SuggestedDnsRecordSchema,
  TEMPLATE_KINDS,
  THEME_DENSITIES2 as THEME_DENSITIES,
  THEME_MODES2 as THEME_MODES,
  THEME_STYLES2 as THEME_STYLES,
  TIMEFRAME_KINDS2 as TIMEFRAME_KINDS,
  TOP_WORLD_LANGUAGES2 as TOP_WORLD_LANGUAGES,
  TOP_WORLD_LANGUAGE_CODES2 as TOP_WORLD_LANGUAGE_CODES,
  TOUR_DELIVERY_STATUSES2 as TOUR_DELIVERY_STATUSES,
  TOUR_EVENT_ID_REGEX2 as TOUR_EVENT_ID_REGEX,
  TRANSLATIONS_API_PREFIX2 as TRANSLATIONS_API_PREFIX,
  TemplateKindSchema,
  TemplateManifestSchema,
  TemplateRouteSchema,
  TemplateThemePresetSchema,
  ThemePreferencesSchema2 as ThemePreferencesSchema,
  TourDeliveryStatusSchema2 as TourDeliveryStatusSchema,
  TourInquiryPayloadSchema2 as TourInquiryPayloadSchema,
  TourInquiryReceiptSchema2 as TourInquiryReceiptSchema,
  TourItemSchema2 as TourItemSchema,
  TourItineraryDaySchema2 as TourItineraryDaySchema,
  UI_SOUNDS,
  VISIT_SOURCES2 as VISIT_SOURCES,
  VISIT_VERIFICATIONS2 as VISIT_VERIFICATIONS,
  VISIT_VISIBILITIES2 as VISIT_VISIBILITIES,
  VisitorThemePrefsSchema2 as VisitorThemePrefsSchema,
  WEBS_STORE_ERROR_CODES2 as WEBS_STORE_ERROR_CODES,
  WORLD_COUNTRY_TOTAL2 as WORLD_COUNTRY_TOTAL,
  adaptLegacyRegionToMarket2 as adaptLegacyRegionToMarket,
  adaptLegacySiteId2 as adaptLegacySiteId,
  adaptLegacySiteSummary2 as adaptLegacySiteSummary,
  assertSafeTemplateManifest,
  boundingBox2 as boundingBox,
  buildMediaObjectKey2 as buildMediaObjectKey,
  buildMediaUrl2 as buildMediaUrl,
  canApplyToResource,
  cartItemCount2 as cartItemCount,
  cartSubtotal2 as cartSubtotal,
  clampScore2 as clampScore,
  collectionNeedsHotspotVerification2 as collectionNeedsHotspotVerification,
  confirmedVisitSignal2 as confirmedVisitSignal,
  createEmptyListResult,
  createSiteLanguageModel2 as createSiteLanguageModel,
  createT2 as createT,
  densifyRoute2 as densifyRoute,
  evidenceLabel2 as evidenceLabel,
  filterList,
  formatCatalogueMoney2 as formatCatalogueMoney,
  formatCoords2 as formatCoords,
  formatMinorMoney2 as formatMinorMoney,
  formatMoney2 as formatMoney,
  geoCircle2 as geoCircle,
  geodesicAzimuthDeg2 as geodesicAzimuthDeg,
  geodesicDistanceKm2 as geodesicDistanceKm,
  geodesicLine2 as geodesicLine,
  geodesicMeasure2 as geodesicMeasure,
  getLanguageDir2 as getLanguageDir,
  isAffiliateClickVisitSignal2 as isAffiliateClickVisitSignal,
  isAnalyticsAllowed2 as isAnalyticsAllowed,
  isNumericJwtSub2 as isNumericJwtSub,
  isOfferExpired,
  isOnFrontHemisphere2 as isOnFrontHemisphere,
  isRecognizedRole2 as isRecognizedRole,
  isRegionCode2 as isRegionCode,
  isRetryableErrorCode2 as isRetryableErrorCode,
  isRtlLanguage2 as isRtlLanguage,
  isSameSiteBindingScope2 as isSameSiteBindingScope,
  isSdkError2 as isSdkError,
  jsonLdArticle2 as jsonLdArticle,
  jsonLdBreadcrumbList2 as jsonLdBreadcrumbList,
  jsonLdFaqPage2 as jsonLdFaqPage,
  jsonLdItemList2 as jsonLdItemList,
  jsonLdNewsArticle2 as jsonLdNewsArticle,
  jsonLdOrganization2 as jsonLdOrganization,
  jsonLdProduct2 as jsonLdProduct,
  jsonLdVideoGame2 as jsonLdVideoGame,
  jsonLdWebSite2 as jsonLdWebSite,
  langToOgLocale2 as langToOgLocale,
  mapErrorCodeToI18nKey2 as mapErrorCodeToI18nKey,
  mapHttpStatusToErrorCode2 as mapHttpStatusToErrorCode,
  mergeBrandAndVisitorPrefs2 as mergeBrandAndVisitorPrefs,
  normalizeLanguageCode2 as normalizeLanguageCode,
  parseFilterQuery,
  parseLegacyThemePrefsSafe2 as parseLegacyThemePrefsSafe,
  parseListQuery,
  parseRegionCode2 as parseRegionCode,
  parseStoredDesign2 as parseStoredDesign,
  parseStorefrontMarket2 as parseStorefrontMarket,
  parseThemePreferencesCookie2 as parseThemePreferencesCookie,
  pickCookie2 as pickCookie,
  pickOfferForRegion2 as pickOfferForRegion,
  prefersReducedMotion,
  redactSensitive2 as redactSensitive,
  resolveCanonicalHost2 as resolveCanonicalHost,
  resolveVisitorPrefs2 as resolveVisitorPrefs,
  sanitizeDomainVerification,
  sanitizeDuplicatedSiteConfig2 as sanitizeDuplicatedSiteConfig,
  sanitizePassportText2 as sanitizePassportText,
  serializeFilterQuery,
  serializeListQuery,
  serializeStoredDesign2 as serializeStoredDesign,
  toggleFilterValue,
  validateBrowserTourInquiry2 as validateBrowserTourInquiry,
  validatePublishThemeConfig2 as validatePublishThemeConfig,
  worldPercent2 as worldPercent,
  z2 as z
};

//# debugId=BC75C1CDE61EC77F64756E2164756E21
//# sourceMappingURL=index.js.map
