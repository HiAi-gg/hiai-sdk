import {
  SdkError2,
  SiteIdSchema2
} from "./chunk-hdz2rgvg.js";

// src/contracts/prefs.ts
import { z } from "zod";
var HIAI_THEME_STORAGE_KEY2 = "hiai-theme";
var HIAI_LANGUAGE_STORAGE_KEY2 = "hiai-language";
var THEME_MODES2 = ["light", "dark", "system"];
var THEME_STYLES2 = [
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
];
var THEME_DENSITIES2 = ["default", "pop", "broadcast"];
var LAYOUT_WIDTHS2 = ["compact", "standard", "wide"];
var CORNER_RADII2 = ["sharp", "balanced", "rounded", "pill"];
var MOTION_LEVELS2 = ["full", "reduced", "none"];
var COMPONENT_VARIANT_IDS2 = ["v1", "v2"];
var SCROLLBAR_STYLES2 = ["default", "thin", "bold", "accent", "hidden"];
var FONT_PRESET_IDS2 = [
  "hiai",
  "modern",
  "jakarta",
  "tech",
  "broadcast",
  "editorial",
  "storybook",
  "travel",
  "friendly",
  "atlas",
  "poster",
  "luxury",
  "comic"
];
var EMOJI_PACK_IDS2 = [
  "native",
  "sensa",
  "emojitwo",
  "lark",
  "dotto",
  "fun-emoji",
  "iconic-drills",
  "beedii"
];
var FLOATING_DOCK_POSITIONS2 = ["bottom-right", "bottom-left"];
var ThemePreferencesRawSchema = z.object({
  mode: z.enum(THEME_MODES2),
  style: z.enum(THEME_STYLES2),
  palette: z.string().min(1),
  font: z.enum(FONT_PRESET_IDS2),
  density: z.enum(THEME_DENSITIES2),
  emojiSet: z.enum(EMOJI_PACK_IDS2),
  scrollbar: z.enum(SCROLLBAR_STYLES2).optional(),
  width: z.enum(LAYOUT_WIDTHS2).optional(),
  radius: z.enum(CORNER_RADII2).optional(),
  motion: z.enum(MOTION_LEVELS2).optional(),
  componentVariant: z.enum(COMPONENT_VARIANT_IDS2).optional()
});
var ThemePreferencesSchema2 = ThemePreferencesRawSchema.extend({
  mode: z.enum(THEME_MODES2).default("system"),
  style: z.enum(THEME_STYLES2).default("hiai"),
  palette: z.string().min(1).default("mint-canon"),
  font: z.enum(FONT_PRESET_IDS2).default("hiai"),
  density: z.enum(THEME_DENSITIES2).default("default"),
  emojiSet: z.enum(EMOJI_PACK_IDS2).default("sensa"),
  scrollbar: z.enum(SCROLLBAR_STYLES2).default("default"),
  width: z.enum(LAYOUT_WIDTHS2).default("standard"),
  radius: z.enum(CORNER_RADII2).default("balanced"),
  motion: z.enum(MOTION_LEVELS2).default("full"),
  componentVariant: z.enum(COMPONENT_VARIANT_IDS2).default("v1")
});
var BrandThemeDefaultsSchema2 = z.object({
  mode: z.enum(THEME_MODES2).default("light"),
  style: z.enum(THEME_STYLES2).default("hiai"),
  palette: z.string().min(1).default("mint-canon"),
  font: z.enum(FONT_PRESET_IDS2).default("hiai"),
  density: z.enum(THEME_DENSITIES2).default("default"),
  emojiSet: z.enum(EMOJI_PACK_IDS2).default("native"),
  scrollbar: z.enum(SCROLLBAR_STYLES2).default("default"),
  width: z.enum(LAYOUT_WIDTHS2).default("standard"),
  radius: z.enum(CORNER_RADII2).default("balanced"),
  motion: z.enum(MOTION_LEVELS2).default("full"),
  componentVariant: z.enum(COMPONENT_VARIANT_IDS2).default("v1")
});
var VisitorThemePrefsSchema2 = z.object({
  mode: z.enum(THEME_MODES2).optional(),
  motion: z.enum(MOTION_LEVELS2).optional(),
  scrollbar: z.enum(SCROLLBAR_STYLES2).optional()
});
function mergeBrandAndVisitorPrefs2(brand, visitor = {}) {
  return {
    ...brand,
    mode: visitor.mode ?? brand.mode,
    motion: visitor.motion ?? brand.motion,
    scrollbar: visitor.scrollbar ?? brand.scrollbar
  };
}
function parseLegacyThemePrefsSafe2(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { prefs: {}, warnings: [] };
  }
  const src = raw;
  const prefs = {};
  const warnings = [];
  const pickEnum = (key, allowed) => {
    const v = src[key];
    if (v === undefined)
      return;
    if (typeof v === "string" && allowed.includes(v)) {
      prefs[key] = v;
    } else {
      warnings.push(`Ignored unknown legacy value for "${String(key)}": ${String(v)}`);
    }
  };
  pickEnum("mode", THEME_MODES2);
  pickEnum("style", THEME_STYLES2);
  if (typeof src.palette === "string" && src.palette.trim().length > 0) {
    prefs.palette = src.palette.trim();
  } else if (src.palette !== undefined) {
    warnings.push(`Ignored invalid legacy palette: ${String(src.palette)}`);
  }
  pickEnum("font", FONT_PRESET_IDS2);
  pickEnum("density", THEME_DENSITIES2);
  pickEnum("emojiSet", EMOJI_PACK_IDS2);
  pickEnum("scrollbar", SCROLLBAR_STYLES2);
  pickEnum("width", LAYOUT_WIDTHS2);
  pickEnum("radius", CORNER_RADII2);
  pickEnum("motion", MOTION_LEVELS2);
  pickEnum("componentVariant", COMPONENT_VARIANT_IDS2);
  return { prefs, warnings };
}
function validatePublishThemeConfig2(raw) {
  const parsed = ThemePreferencesRawSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      issues: parsed.error.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message
      }))
    };
  }
  return { ok: true, data: ThemePreferencesSchema2.parse(parsed.data) };
}
function parseThemePreferencesCookie2(cookieHeader, key = HIAI_THEME_STORAGE_KEY2) {
  if (!cookieHeader)
    return {};
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]+)`));
  if (!match?.[1])
    return {};
  try {
    const raw = JSON.parse(decodeURIComponent(match[1]));
    const parsed = ThemePreferencesRawSchema.partial().safeParse(raw);
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}
var PREFERRED_DESIGN_STORAGE_KEY2 = "preferredDesign";
var PREFERRED_LANGUAGE_STORAGE_KEY2 = "preferredLanguage";
var PREFERRED_DESIGN_COOKIE2 = "webs_design";
var PREFERRED_LANGUAGE_COOKIE2 = "webs_lang";
var PREFERRED_REGION_STORAGE_KEY2 = "preferredRegion";
var PREFERRED_REGION_COOKIE2 = "webs_region";
var PREFERRED_DESIGN_COOKIE_ALIASES2 = ["webs_design", "nido_design"];
var PREFERRED_LANGUAGE_COOKIE_ALIASES2 = ["webs_lang", "nido_lang"];
function parseStoredDesign2(raw) {
  if (raw == null)
    return null;
  const value = String(raw).trim().toLowerCase();
  if (value === "noir" || value === "dark")
    return "dark";
  if (value === "light" || value === "")
    return "light";
  return null;
}
function serializeStoredDesign2(mode) {
  return mode === "dark" ? "noir" : "light";
}
function pickCookie2(getCookie, names) {
  for (const name of names) {
    const value = getCookie(name);
    if (value)
      return value;
  }
  return null;
}
function resolveVisitorPrefs2(input) {
  const fallbackLang = String(input.defaultLang || "en").trim().toLowerCase() || "en";
  const rawLang = String(input.langParam || pickCookie2(input.getCookie, PREFERRED_LANGUAGE_COOKIE_ALIASES2) || fallbackLang).trim().toLowerCase();
  const available = (input.availableLangs || []).map((code) => code.trim().toLowerCase()).filter(Boolean);
  const lang = !rawLang ? fallbackLang : available.length && !available.includes(rawLang) ? fallbackLang : rawLang;
  const themeMode = parseStoredDesign2(input.designParam) || parseStoredDesign2(pickCookie2(input.getCookie, PREFERRED_DESIGN_COOKIE_ALIASES2)) || "light";
  return { lang, themeMode };
}

// src/contracts/studio.ts
import { z as z2 } from "zod";
var STUDIO_SITES_API_PREFIX2 = "/api/sites";
var CreateSiteFromTemplateRequestSchema2 = z2.object({
  templateId: z2.string().min(1),
  templateVersion: z2.string().min(1),
  name: z2.string().min(1).max(160),
  slug: z2.string().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be lowercase alphanumeric kebab-case"),
  defaultLanguage: z2.string().min(2).max(12).default("en"),
  market: z2.enum(["eu", "gb", "ca", "us", "br"]).optional(),
  themePresetId: z2.string().min(1).optional()
});
var DuplicateSiteConfigSourceSchema2 = z2.object({
  templateId: z2.string().min(1),
  templateVersion: z2.string().min(1),
  blockOrder: z2.array(z2.string().min(1)),
  blockVariants: z2.record(z2.string(), z2.string().min(1)),
  displaySettings: z2.record(z2.string(), z2.unknown()).default({}),
  pages: z2.array(z2.object({
    slug: z2.string().min(1),
    title: z2.string().min(1),
    blockTypes: z2.array(z2.string().min(1)).default([])
  })).default([])
});
var DuplicateSiteConfigRequestSchema2 = z2.object({
  sourceSiteId: SiteIdSchema2,
  targetName: z2.string().min(1).max(160),
  targetSlug: z2.string().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  idempotencyKey: z2.string().min(8).max(160).optional()
});
var FORBIDDEN_DUPLICATE_FIELDS2 = [
  "domains",
  "domain",
  "brandAssets",
  "products",
  "offers",
  "collections",
  "analyticsIds",
  "analytics",
  "secrets",
  "keys",
  "apiKeys",
  "tokens",
  "crm",
  "subscriptions",
  "affiliateIds",
  "affiliate",
  "customers",
  "contacts",
  "tenantId",
  "storeId",
  "projectId",
  "siteId"
];
function sanitizeDuplicatedSiteConfig2(source) {
  const rawPages = Array.isArray(source.pages) ? source.pages : [];
  const emptySkeletonPages = rawPages.filter((p) => Boolean(p && typeof p === "object")).map((p) => ({
    slug: typeof p.slug === "string" && p.slug.trim() ? p.slug.trim() : "home",
    title: typeof p.title === "string" && p.title.trim() ? p.title.trim() : "Page",
    blockTypes: Array.isArray(p.blockTypes) ? p.blockTypes.filter((b) => typeof b === "string" && b.length > 0) : []
  }));
  const rawDisplay = source.displaySettings && typeof source.displaySettings === "object" && !Array.isArray(source.displaySettings) ? source.displaySettings : {};
  const cleanDisplay = {};
  const forbiddenSet = new Set(FORBIDDEN_DUPLICATE_FIELDS2);
  for (const [k, v] of Object.entries(rawDisplay)) {
    if (!forbiddenSet.has(k))
      cleanDisplay[k] = v;
  }
  return DuplicateSiteConfigSourceSchema2.parse({
    templateId: source.templateId,
    templateVersion: source.templateVersion,
    blockOrder: Array.isArray(source.blockOrder) ? source.blockOrder : [],
    blockVariants: source.blockVariants && typeof source.blockVariants === "object" && !Array.isArray(source.blockVariants) ? source.blockVariants : {},
    displaySettings: cleanDisplay,
    pages: emptySkeletonPages
  });
}
var StudioBlockSchema2 = z2.object({
  id: z2.union([z2.string().min(1), z2.number().int()]),
  type: z2.string().min(1),
  variant: z2.string().min(1).optional(),
  order: z2.number().int().nonnegative(),
  visible: z2.boolean().default(true),
  content: z2.record(z2.string(), z2.unknown()).default({}),
  settings: z2.record(z2.string(), z2.unknown()).default({})
});
var SaveDraftRequestSchema2 = z2.object({
  siteId: SiteIdSchema2,
  expectedRevision: z2.number().int().nonnegative(),
  blocks: z2.array(StudioBlockSchema2),
  settings: z2.record(z2.string(), z2.unknown()).default({}),
  theme: ThemePreferencesSchema2.optional(),
  idempotencyKey: z2.string().min(8).max(160).optional()
});
var SaveDraftConflictSchema2 = z2.object({
  error: z2.literal("REVISION_CONFLICT"),
  currentRevision: z2.number().int().nonnegative(),
  serverUpdatedAt: z2.string().min(1)
});
var PublishSiteRequestSchema2 = z2.object({
  siteId: SiteIdSchema2,
  revision: z2.number().int().nonnegative(),
  templateVersion: z2.string().min(1),
  rendererVersion: z2.string().min(1),
  idempotencyKey: z2.string().min(8).max(160)
});
var SiteRevisionSummarySchema2 = z2.object({
  revision: z2.number().int().nonnegative(),
  status: z2.enum(["draft", "published", "archived", "rolled_back"]),
  templateVersion: z2.string().min(1),
  rendererVersion: z2.string().min(1),
  createdAt: z2.string().min(1),
  publishedAt: z2.string().nullable().optional(),
  note: z2.string().optional()
});
var RollbackSiteRequestSchema2 = z2.object({
  siteId: SiteIdSchema2,
  targetRevision: z2.number().int().nonnegative(),
  idempotencyKey: z2.string().min(8).max(160)
});
function canonicalizeForHash(value) {
  if (value === null || typeof value !== "object")
    return JSON.stringify(value);
  if (Array.isArray(value))
    return `[${value.map(canonicalizeForHash).join(",")}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalizeForHash(value[k])}`).join(",")}}`;
}

class InMemoryIdempotencyStore2 {
  entries = new Map;
  execute(key, payload, produce) {
    const fingerprint = canonicalizeForHash(payload);
    const existing = this.entries.get(key);
    if (existing) {
      if (existing.fingerprint !== fingerprint) {
        throw new SdkError2({
          code: "conflict",
          apiCode: "OPERATION_PAYLOAD_MISMATCH",
          status: 409,
          message: `Idempotency key "${key}" was already used with a different payload`
        });
      }
      return { response: existing.response, replayed: true };
    }
    const response = produce();
    this.entries.set(key, { fingerprint, response });
    return { response, replayed: false };
  }
  has(key) {
    return this.entries.has(key);
  }
}

export { HIAI_THEME_STORAGE_KEY2, HIAI_LANGUAGE_STORAGE_KEY2, THEME_MODES2, THEME_STYLES2, THEME_DENSITIES2, LAYOUT_WIDTHS2, CORNER_RADII2, MOTION_LEVELS2, COMPONENT_VARIANT_IDS2, SCROLLBAR_STYLES2, FONT_PRESET_IDS2, EMOJI_PACK_IDS2, FLOATING_DOCK_POSITIONS2, ThemePreferencesSchema2, BrandThemeDefaultsSchema2, VisitorThemePrefsSchema2, mergeBrandAndVisitorPrefs2, parseLegacyThemePrefsSafe2, validatePublishThemeConfig2, parseThemePreferencesCookie2, PREFERRED_DESIGN_STORAGE_KEY2, PREFERRED_LANGUAGE_STORAGE_KEY2, PREFERRED_DESIGN_COOKIE2, PREFERRED_LANGUAGE_COOKIE2, PREFERRED_REGION_STORAGE_KEY2, PREFERRED_REGION_COOKIE2, PREFERRED_DESIGN_COOKIE_ALIASES2, PREFERRED_LANGUAGE_COOKIE_ALIASES2, parseStoredDesign2, serializeStoredDesign2, pickCookie2, resolveVisitorPrefs2, STUDIO_SITES_API_PREFIX2, CreateSiteFromTemplateRequestSchema2, DuplicateSiteConfigSourceSchema2, DuplicateSiteConfigRequestSchema2, FORBIDDEN_DUPLICATE_FIELDS2, sanitizeDuplicatedSiteConfig2, StudioBlockSchema2, SaveDraftRequestSchema2, SaveDraftConflictSchema2, PublishSiteRequestSchema2, SiteRevisionSummarySchema2, RollbackSiteRequestSchema2, InMemoryIdempotencyStore2 };

//# debugId=0D524E65EE90C08364756E2164756E21
//# sourceMappingURL=chunk-tjrtg1s1.js.map
