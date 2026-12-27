import {
  adaptLegacySiteId2
} from "./chunk-hdz2rgvg.js";

// src/contracts/forms.ts
var FORMS_API_PREFIX2 = "/api/v1/forms";
var FORM_TYPES2 = ["contact", "inquiry", "newsletter", "booking", "referral", "tour_inquiry"];
var FORM_HONEYPOT_FIELD2 = "website_url";
var FORM_CONSENT_FIELD2 = "consent";
var INQUIRY_PROJECT_TYPES2 = [
  "ai_automation",
  "saas",
  "ecommerce",
  "mobile_app",
  "website",
  "ux_design",
  "web3",
  "branding",
  "marketing",
  "social_content",
  "producing",
  "other"
];
var FORM_ERROR_CODES2 = [
  "MISSING_PARAMS",
  "SITE_NOT_FOUND",
  "FORM_NOT_CONFIGURED",
  "VALIDATION_FAILED",
  "RATE_LIMITED",
  "MAIL_DELIVERY_FAILED",
  "INTERNAL",
  "NETWORK",
  "UNKNOWN"
];
function mapErrorCodeToI18nKey2(code) {
  const map = {
    SITE_NOT_FOUND: "forms.error.site_not_found",
    FORM_NOT_CONFIGURED: "forms.error.form_not_configured",
    VALIDATION_FAILED: "forms.error.validation_failed",
    RATE_LIMITED: "forms.error.rate_limited",
    MAIL_DELIVERY_FAILED: "forms.error.server",
    INTERNAL: "forms.error.server",
    NETWORK: "forms.error.network",
    UNKNOWN: "forms.error.server",
    MISSING_PARAMS: "forms.error.server"
  };
  return map[code] || "forms.error.server";
}
var GOLDEN_CONTACT_SUBMIT2 = Object.freeze({
  siteSlug: "test",
  formType: "contact",
  variant: "default",
  lang: "en",
  data: Object.freeze({
    name: "Alex Rivera",
    email: "alex@example.com",
    message: "Hello from a new site."
  }),
  meta: Object.freeze({
    sourceUrl: "http://test.localhost/",
    referrer: "",
    utm: Object.freeze({})
  })
});

// src/contracts/media.ts
var MEDIA_API_PREFIX2 = "/api/v1/images";
var MEDIA_OBJECT_PREFIX_DEFAULT2 = "sites";
var MEDIA_ENV_KEYS2 = {
  origin: "PUBLIC_MEDIA_ORIGIN",
  prefix: "PUBLIC_MEDIA_PREFIX",
  bucket: "PUBLIC_MEDIA_BUCKET"
};
var MEDIA_CONTRACT2 = Object.freeze({
  apiPrefix: MEDIA_API_PREFIX2,
  objectPrefixDefault: MEDIA_OBJECT_PREFIX_DEFAULT2,
  envKeys: MEDIA_ENV_KEYS2
});
function buildMediaObjectKey2(siteSlug, filename, objectPrefix = MEDIA_OBJECT_PREFIX_DEFAULT2) {
  const safeSlug = siteSlug.replace(/^\/+|\/+$/g, "");
  const safeName = filename.replace(/^\/+/, "");
  return `${objectPrefix}/${safeSlug}/${safeName}`;
}
function buildMediaUrl2(origin, objectKey) {
  const base = origin.replace(/\/+$/, "");
  const key = objectKey.replace(/^\/+/, "");
  if (!base)
    return `/${key}`;
  return `${base}/${key}`;
}
var MEDIA_UPLOAD_PATH2 = `${MEDIA_API_PREFIX2}/upload`;
var MEDIA_UPLOAD_MAX_BYTES2 = 10 * 1024 * 1024;
var MEDIA_ALLOWED_TYPES2 = ["image/jpeg", "image/png", "image/gif", "image/webp"];

// src/contracts/sites.ts
var SITES_API_PREFIX2 = "/api/v1/sites";
var HOMEPAGE_BLOCKS_API_PREFIX2 = "/api/v1/homepage-blocks";
var ARTICLES_API_PREFIX2 = "/api/v1/articles";
var SITE_CONTENT_API_PREFIX2 = "/api/v1/site-content";
var TRANSLATIONS_API_PREFIX2 = "/api/v1/translations";
function adaptLegacySiteSummary2(raw) {
  return {
    ...raw,
    id: adaptLegacySiteId2(raw.id)
  };
}

// src/contracts/seo.ts
var PRIVATE_HOST_PATTERN = /^(localhost|0\.0\.0\.0|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.|.*\.localhost$|.*\.internal$)/i;
function normalizeHost(value) {
  if (!value)
    return "";
  const raw = value.trim();
  if (!raw)
    return "";
  const withProtocol = raw.includes("://") ? raw : `https://${raw}`;
  try {
    return new URL(withProtocol).hostname.toLowerCase();
  } catch {
    return raw.toLowerCase().replace(/^https?:\/\//, "").split("/")[0].split(":")[0];
  }
}
function resolveCanonicalHost2(input) {
  const siteHost = normalizeHost(input.siteDomain);
  if (siteHost && !PRIVATE_HOST_PATTERN.test(siteHost))
    return siteHost;
  const incoming = normalizeHost(input.requestHost);
  if (incoming && !PRIVATE_HOST_PATTERN.test(incoming))
    return incoming;
  return input.fallback || "";
}
function jsonLdWebSite2(meta) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: meta.siteName || meta.title,
    description: meta.description,
    url: meta.canonical
  };
}
function jsonLdProduct2(meta) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: meta.name,
    description: meta.description,
    url: meta.url,
    image: meta.image,
    sku: meta.sku,
    brand: meta.brand ? { "@type": "Brand", name: meta.brand } : undefined,
    offers: meta.price != null ? {
      "@type": "Offer",
      price: meta.price,
      priceCurrency: meta.currency || "EUR",
      availability: `https://schema.org/${meta.availability || "InStock"}`,
      url: meta.url
    } : undefined
  };
}
function jsonLdOrganization2(meta) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: meta.name,
    url: meta.url,
    email: meta.email,
    areaServed: meta.areaServed
  };
}
function jsonLdVideoGame2(meta) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: meta.name,
    description: meta.description,
    url: meta.url,
    image: meta.image,
    genre: meta.genre,
    gamePlatform: meta.gamePlatform,
    publisher: meta.publisher ? { "@type": "Organization", name: meta.publisher } : undefined,
    offers: meta.offers ? {
      "@type": "Offer",
      price: meta.offers.price,
      priceCurrency: meta.offers.currency
    } : undefined
  };
}
function jsonLdArticle2(meta) {
  const authorName = meta.authorName || meta.author;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: meta.headline,
    description: meta.description,
    url: meta.url,
    image: meta.image,
    datePublished: meta.datePublished,
    dateModified: meta.dateModified || meta.datePublished,
    author: authorName ? { "@type": "Person", name: authorName } : undefined,
    publisher: meta.publisherName ? { "@type": "Organization", name: meta.publisherName } : undefined
  };
}
function jsonLdNewsArticle2(meta) {
  return {
    ...jsonLdArticle2({
      headline: meta.headline,
      description: meta.description,
      url: meta.url,
      image: meta.image,
      datePublished: meta.datePublished,
      dateModified: meta.dateModified,
      authorName: meta.authorName,
      publisherName: meta.publisherName
    }),
    "@type": "NewsArticle",
    articleSection: meta.section
  };
}
function jsonLdBreadcrumbList2(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url
    }))
  };
}
function jsonLdFaqPage2(items) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a }
    }))
  };
}
function jsonLdItemList2(items, name) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: item.url
    }))
  };
}

// src/contracts/consent.ts
var COOKIE_CONSENT_STORAGE_KEY2 = "cookie_consent_v1";
var COOKIE_CONSENT_EVENT2 = "webs:cookie-consent";
var COOKIE_CONSENT_VALUES2 = ["accepted", "declined"];
function isAnalyticsAllowed2(value) {
  return value === "accepted" || value === "all";
}

// src/contracts/i18n.ts
var DEFAULT_LANGUAGE2 = "en";
var CANONICAL_LANGUAGE_CODES2 = [
  "en",
  "es",
  "ru",
  "fr",
  "de",
  "pt",
  "it",
  "nl",
  "pl",
  "tr",
  "ar",
  "ur",
  "hi",
  "bn",
  "id",
  "ja",
  "ko",
  "zh",
  "th",
  "sw",
  "vi",
  "uk",
  "cs",
  "ro"
];
var RTL_LANGUAGE_CODES2 = ["ar", "he", "fa", "ur"];
var TOP_WORLD_LANGUAGE_CODES2 = [
  "en",
  "pt",
  "ru",
  "es",
  "fr",
  "zh",
  "hi",
  "ar",
  "bn",
  "id"
];
var TOP_WORLD_LANGUAGES2 = [
  { code: "en", name: "English", nativeName: "English", flagCountry: "gb", dir: "ltr" },
  { code: "pt", name: "Portuguese", nativeName: "Português", flagCountry: "pt", dir: "ltr" },
  { code: "ru", name: "Russian", nativeName: "Русский", flagCountry: "ru", dir: "ltr" },
  { code: "es", name: "Spanish", nativeName: "Español", flagCountry: "es", dir: "ltr" },
  { code: "fr", name: "French", nativeName: "Français", flagCountry: "fr", dir: "ltr" },
  { code: "zh", name: "Chinese (Simplified)", nativeName: "中文", flagCountry: "cn", dir: "ltr" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", flagCountry: "in", dir: "ltr" },
  { code: "ar", name: "Arabic", nativeName: "العربية", flagCountry: "sa", dir: "rtl" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", flagCountry: "bd", dir: "ltr" },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia", flagCountry: "id", dir: "ltr" }
];
var LANGUAGE_ALIASES2 = {
  "en-us": "en",
  "en-gb": "en",
  "pt-pt": "pt",
  "pt-br": "pt",
  "zh-cn": "zh",
  "zh-tw": "zh"
};
var CANONICAL_LANGUAGES2 = [
  { code: "en", name: "English", nativeName: "English", flagCountry: "gb" },
  { code: "es", name: "Spanish", nativeName: "Español", flagCountry: "es" },
  { code: "ru", name: "Russian", nativeName: "Русский", flagCountry: "ru" },
  { code: "fr", name: "French", nativeName: "Français", flagCountry: "fr" },
  { code: "de", name: "German", nativeName: "Deutsch", flagCountry: "de" },
  { code: "pt", name: "Portuguese", nativeName: "Português", flagCountry: "pt" },
  { code: "it", name: "Italian", nativeName: "Italiano", flagCountry: "it" },
  { code: "nl", name: "Dutch", nativeName: "Nederlands", flagCountry: "nl" },
  { code: "pl", name: "Polish", nativeName: "Polski", flagCountry: "pl" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe", flagCountry: "tr" },
  { code: "ar", name: "Arabic", nativeName: "العربية", flagCountry: "sa" },
  { code: "ur", name: "Urdu", nativeName: "اردو", flagCountry: "pk" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", flagCountry: "in" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", flagCountry: "bd" },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia", flagCountry: "id" },
  { code: "ja", name: "Japanese", nativeName: "日本語", flagCountry: "jp" },
  { code: "ko", name: "Korean", nativeName: "한국어", flagCountry: "kr" },
  { code: "zh", name: "Chinese", nativeName: "中文", flagCountry: "cn" },
  { code: "th", name: "Thai", nativeName: "ไทย", flagCountry: "th" },
  { code: "sw", name: "Swahili", nativeName: "Kiswahili", flagCountry: "ke" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt", flagCountry: "vn" },
  { code: "uk", name: "Ukrainian", nativeName: "Українська", flagCountry: "ua" },
  { code: "cs", name: "Czech", nativeName: "Čeština", flagCountry: "cz" },
  { code: "ro", name: "Romanian", nativeName: "Română", flagCountry: "ro" }
];
var OG_LOCALE = {
  en: "en_US",
  ru: "ru_RU",
  es: "es_ES",
  fr: "fr_FR",
  de: "de_DE",
  pt: "pt_PT",
  it: "it_IT",
  ja: "ja_JP",
  zh: "zh_CN",
  ko: "ko_KR",
  ar: "ar_SA",
  hi: "hi_IN",
  tr: "tr_TR",
  vi: "vi_VN",
  th: "th_TH",
  pl: "pl_PL",
  nl: "nl_NL",
  bn: "bn_BD",
  ur: "ur_PK",
  id: "id_ID",
  sw: "sw_KE",
  uk: "uk_UA",
  cs: "cs_CZ",
  ro: "ro_RO"
};
function normalizeLanguageCode2(value) {
  const normalized = String(value || "").trim().toLowerCase().replace(/_/g, "-");
  if (!normalized)
    return DEFAULT_LANGUAGE2;
  return LANGUAGE_ALIASES2[normalized] || normalized.split("-")[0] || DEFAULT_LANGUAGE2;
}
function isRtlLanguage2(lang) {
  const code = normalizeLanguageCode2(lang);
  return RTL_LANGUAGE_CODES2.includes(code);
}
function getLanguageDir2(lang) {
  return isRtlLanguage2(lang) ? "rtl" : "ltr";
}
function langToOgLocale2(lang) {
  const code = normalizeLanguageCode2(lang);
  return OG_LOCALE[code] || `${code}_${code.toUpperCase()}`;
}
function createT2(translations) {
  return function t(key, fallback = "") {
    const value = translations[key];
    if (value && value !== key)
      return value;
    return fallback;
  };
}
function createSiteLanguageModel2(settings) {
  const defaultLanguage = normalizeLanguageCode2(settings?.defaultLanguage || DEFAULT_LANGUAGE2);
  const seen = new Set;
  const availableLanguages = [];
  for (const lang of settings?.availableLanguages || []) {
    const code = normalizeLanguageCode2(lang);
    if (!code || seen.has(code))
      continue;
    seen.add(code);
    availableLanguages.push(code);
  }
  if (!availableLanguages.length)
    availableLanguages.push(defaultLanguage);
  if (!availableLanguages.includes(defaultLanguage))
    availableLanguages.unshift(defaultLanguage);
  return {
    defaultLanguage,
    availableLanguages,
    isMultilingual: availableLanguages.length > 1
  };
}

// src/contracts/commerce.ts
var COMMERCE_API_PREFIX2 = "/api/v1/commerce";
var CART_API_PREFIX2 = "/api/v1/cart";
var CART_ID_STORAGE_KEY2 = "webs_cart_id";
var PRODUCT_STATUSES2 = ["draft", "active", "archived"];
var INVENTORY_STATES2 = ["in_stock", "low_stock", "sold_out", "preorder"];
var COMMERCE_ERROR_CODES2 = [
  "NOT_FOUND",
  "SOLD_OUT",
  "INVALID_VARIANT",
  "CART_EMPTY",
  "CHECKOUT_UNAVAILABLE",
  "VALIDATION_FAILED",
  "NETWORK",
  "UNKNOWN"
];
function formatMoney2(money, locale = "en-IE") {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: money.currency
    }).format(money.amount);
  } catch {
    return `${money.currency} ${money.amount.toFixed(2)}`;
  }
}
function cartItemCount2(cart) {
  return cart?.itemCount ?? cart?.lines.reduce((sum, line) => sum + line.quantity, 0) ?? 0;
}
function cartSubtotal2(cart) {
  if (cart?.subtotal)
    return cart.subtotal;
  const currency = cart?.currency ?? "EUR";
  const amount = cart?.lines.reduce((sum, line) => sum + line.unitPrice.amount * line.quantity, 0) ?? 0;
  return { amount, currency };
}

// src/contracts/search.ts
var SEARCH_API_PREFIX2 = "/api/v1/search";
var SEARCH_HIT_TYPES2 = [
  "product",
  "collection",
  "article",
  "page",
  "category",
  "topic",
  "question",
  "provider",
  "game",
  "ingredient",
  "guide",
  "brand",
  "project",
  "robot",
  "company",
  "technology",
  "author",
  "signal",
  "look",
  "story",
  "city"
];
var EMPTY_SEARCH_RESULT2 = Object.freeze({
  q: "",
  hits: Object.freeze([]),
  total: 0,
  page: 1,
  limit: 12,
  suggestions: Object.freeze([]),
  popular: Object.freeze([])
});

// src/contracts/catalogue.ts
var CATALOGUE_API_PREFIX2 = "/api/v1/catalogue";
var REGION_CODES2 = ["EU", "US"];
var EVIDENCE_LEVELS2 = [
  "STRONG",
  "MODERATE",
  "LIMITED",
  "TRADITIONAL_USE",
  "INSUFFICIENT"
];
var EVIDENCE_LEVEL_LABELS2 = {
  STRONG: "Strong",
  MODERATE: "Moderate",
  LIMITED: "Limited",
  TRADITIONAL_USE: "Traditional use",
  INSUFFICIENT: "Insufficient"
};
var PRODUCT_CATEGORIES2 = [
  "functional-coffee",
  "matcha",
  "tea",
  "electrolytes",
  "protein",
  "greens",
  "minerals",
  "botanicals",
  "functional-mushrooms"
];
var PRODUCT_CATEGORY_LABELS2 = {
  "functional-coffee": "Functional Coffee",
  matcha: "Matcha",
  tea: "Tea",
  electrolytes: "Electrolytes",
  protein: "Protein",
  greens: "Greens",
  minerals: "Minerals",
  botanicals: "Botanicals",
  "functional-mushrooms": "Functional Mushrooms"
};
var OFFER_AVAILABILITY2 = ["in_stock", "unavailable", "region_blocked"];
var REGION_PROFILES2 = {
  EU: {
    code: "EU",
    flag: "EU",
    name: "Portugal / EU (EFSA active)",
    currency: "EUR",
    regulator: "EFSA",
    summary: "EFSA authorized claims, Novel Food Regulation (EU) 2015/2283 checks, WeightWorld, Bulk EU, iHerb Europe."
  },
  US: {
    code: "US",
    flag: "US",
    name: "United States (FDA DSHEA)",
    currency: "USD",
    regulator: "FDA / DSHEA",
    summary: "FDA structure/function claims, DSHEA 1994, Momentous, Ancient Nutrition, MUD\\WTR US direct."
  }
};
function isRegionCode2(value) {
  return value === "EU" || value === "US";
}
function parseRegionCode2(value, fallback = "EU") {
  return isRegionCode2(value) ? value : fallback;
}
function evidenceLabel2(level) {
  return EVIDENCE_LEVEL_LABELS2[level];
}
function pickOfferForRegion2(offers, region) {
  const inRegion = offers.filter((offer) => offer.region === region);
  return inRegion.find((offer) => offer.availability === "in_stock") ?? inRegion[0];
}
function formatCatalogueMoney2(money, locale = money.currency === "USD" ? "en-US" : "en-IE") {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: money.currency
    }).format(money.amount);
  } catch {
    const symbol = money.currency === "USD" ? "$" : "€";
    return `${symbol}${money.amount.toFixed(2)}`;
  }
}

// src/contracts/passport.ts
var PASSPORT_API_PREFIX2 = "/api/v1/passport";
var WORLD_COUNTRY_TOTAL2 = 195;
var GEO_ENTITY_TYPES2 = ["country", "city", "place"];
var PLACE_STATUS_VALUES2 = ["visited", "want_to_go", "favourite"];
var VISIT_SOURCES2 = ["manual", "booking", "trip", "import"];
var VISIT_VERIFICATIONS2 = ["self_reported", "booking_confirmed", "system_inferred"];
var VISIT_VISIBILITIES2 = ["private", "friends", "public"];
var MAP_LAYERS2 = ["countries", "cities", "places", "trips"];
var TIMEFRAME_KINDS2 = ["lifetime", "this_year", "last_year", "year"];
var SHARE_FORMATS2 = ["map", "passport", "stats", "ranking", "year_recap"];
var SHARE_THEMES2 = ["coral", "ink", "lime", "night"];
var POLL_TYPES2 = ["been_there", "which_one", "where_next", "rate_it", "map"];
var POLL_VOTES2 = ["been", "want_to_go", "choice", "rating"];
var PASSPORT_ANALYTICS_EVENTS2 = [
  "passport_opened",
  "passport_location_added",
  "passport_location_edited",
  "passport_location_removed",
  "passport_year_changed",
  "city_scored",
  "country_scored",
  "passport_share_started",
  "passport_share_generated",
  "passport_share_opened",
  "poll_created",
  "poll_opened",
  "poll_voted",
  "booking_visit_suggested",
  "booking_visit_confirmed"
];
var NOTE_MAX_LENGTH2 = 2000;
var SCORE_MIN2 = 0;
var SCORE_MAX2 = 10;
function clampScore2(value) {
  if (!Number.isFinite(value))
    return 0;
  return Math.min(SCORE_MAX2, Math.max(SCORE_MIN2, Math.round(value * 10) / 10));
}
function worldPercent2(countriesVisited, total = WORLD_COUNTRY_TOTAL2) {
  if (total <= 0)
    return 0;
  return Math.round(Math.max(0, countriesVisited) / total * 1000) / 10;
}
function sanitizePassportText2(input, max = NOTE_MAX_LENGTH2) {
  return input.replace(/<[^>]*>/g, "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
}
function isAffiliateClickVisitSignal2(kind) {
  return kind === "affiliate_click" || kind === "click";
}
function confirmedVisitSignal2(kind) {
  return kind === "booking_confirmed" || kind === "trip_completed" || kind === "experience_completed";
}

export { FORMS_API_PREFIX2, FORM_TYPES2, FORM_HONEYPOT_FIELD2, FORM_CONSENT_FIELD2, INQUIRY_PROJECT_TYPES2, FORM_ERROR_CODES2, mapErrorCodeToI18nKey2, GOLDEN_CONTACT_SUBMIT2, MEDIA_API_PREFIX2, MEDIA_OBJECT_PREFIX_DEFAULT2, MEDIA_ENV_KEYS2, MEDIA_CONTRACT2, buildMediaObjectKey2, buildMediaUrl2, MEDIA_UPLOAD_PATH2, MEDIA_UPLOAD_MAX_BYTES2, MEDIA_ALLOWED_TYPES2, SITES_API_PREFIX2, HOMEPAGE_BLOCKS_API_PREFIX2, ARTICLES_API_PREFIX2, SITE_CONTENT_API_PREFIX2, TRANSLATIONS_API_PREFIX2, adaptLegacySiteSummary2, resolveCanonicalHost2, jsonLdWebSite2, jsonLdProduct2, jsonLdOrganization2, jsonLdVideoGame2, jsonLdArticle2, jsonLdNewsArticle2, jsonLdBreadcrumbList2, jsonLdFaqPage2, jsonLdItemList2, COOKIE_CONSENT_STORAGE_KEY2, COOKIE_CONSENT_EVENT2, COOKIE_CONSENT_VALUES2, isAnalyticsAllowed2, DEFAULT_LANGUAGE2, CANONICAL_LANGUAGE_CODES2, RTL_LANGUAGE_CODES2, TOP_WORLD_LANGUAGE_CODES2, TOP_WORLD_LANGUAGES2, LANGUAGE_ALIASES2, CANONICAL_LANGUAGES2, normalizeLanguageCode2, isRtlLanguage2, getLanguageDir2, langToOgLocale2, createT2, createSiteLanguageModel2, COMMERCE_API_PREFIX2, CART_API_PREFIX2, CART_ID_STORAGE_KEY2, PRODUCT_STATUSES2, INVENTORY_STATES2, COMMERCE_ERROR_CODES2, formatMoney2, cartItemCount2, cartSubtotal2, SEARCH_API_PREFIX2, SEARCH_HIT_TYPES2, EMPTY_SEARCH_RESULT2, CATALOGUE_API_PREFIX2, REGION_CODES2, EVIDENCE_LEVELS2, EVIDENCE_LEVEL_LABELS2, PRODUCT_CATEGORIES2, PRODUCT_CATEGORY_LABELS2, OFFER_AVAILABILITY2, REGION_PROFILES2, isRegionCode2, parseRegionCode2, evidenceLabel2, pickOfferForRegion2, formatCatalogueMoney2, PASSPORT_API_PREFIX2, WORLD_COUNTRY_TOTAL2, GEO_ENTITY_TYPES2, PLACE_STATUS_VALUES2, VISIT_SOURCES2, VISIT_VERIFICATIONS2, VISIT_VISIBILITIES2, MAP_LAYERS2, TIMEFRAME_KINDS2, SHARE_FORMATS2, SHARE_THEMES2, POLL_TYPES2, POLL_VOTES2, PASSPORT_ANALYTICS_EVENTS2, NOTE_MAX_LENGTH2, SCORE_MIN2, SCORE_MAX2, clampScore2, worldPercent2, sanitizePassportText2, isAffiliateClickVisitSignal2, confirmedVisitSignal2 };

//# debugId=C6CACBE91FB84EE164756E2164756E21
//# sourceMappingURL=chunk-pfhefrkd.js.map
