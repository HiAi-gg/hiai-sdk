import {
  PACKAGE_NAME2,
  PACKAGE_VERSION2,
  schemaVersion2,
  PROJECT_MACHINE_CONTRACT_VERSION2,
  DRAFT_CONTRACT_VERSION2,
  RELEASE_GIT_TAG2,
  RELEASE_GITHUB_PIN2,
  UNRATIFIED_RELEASE_VERSION2,
  isDraftContractVersion2,
  classifyContractPin2,
  isAllowedContractPin2,
  PROJECT_CAPABILITIES_PATH2,
  OPERATIONS_PATH2,
  operationReceiptPath2,
  ADMIN_BFF_CAPABILITIES_PATH_TEMPLATE2,
  adminBffCapabilitiesPath2,
  FORBIDDEN_SHARED_DISCOVER_PATH2,
  isOpaqueRevision2,
  rejectNumericRevision2,
  DISCOVERY_STATES2,
  M1_OPERATION_IDS2,
  NEXT_MILESTONE_OPERATION_IDS2,
  ARTICLE_TRANSLATION_OPERATION_IDS2,
  isM1Operation2,
  isArticleTranslationOperation2,
  articleTranslationRequiresApproval2,
  classifyDiscoveryState2,
  canonicalizeArticleLocale2,
  readArticleTranslationCapability2,
  articleTranslationResourceId2,
  parseArticleTranslationResourceId2,
  SOURCE_ARTICLE_REVISION_CAS2,
  readSourceArticleRevision2,
  validateArticleTranslationRequest2,
  APPROVAL_AUTHORITIES2,
  isForbiddenApprovalBoolean2,
  isAllowedApprovalAuthority2,
  REQUIRED_APPROVAL_BINDING_FIELDS2,
  validateApprovalBinding2,
  validateApprovalBind2,
  resourceKey2,
  resourceMatchesBinding2,
  M2M_AUTHORIZATION_HEADER2,
  M2M_AUTHORIZATION_SCHEME2,
  MACHINE_SCOPES2,
  CREDENTIAL_DISPLAY_STATES2,
  parseServiceCredentialAuthorization2,
  bearerAuthorizationHeader2,
  redactCredential2,
  scopeAllows2,
  requiredScopeForOperation2,
  OPERATION_STATUSES2,
  TERMINAL_OPERATION_STATUSES2,
  NON_TERMINAL_OPERATION_STATUSES2,
  TERMINAL_RECEIPT_STATUSES2,
  CLIENT_POLL_TIMEOUT_MESSAGE2,
  isRejected2,
  isTerminalReceipt2,
  isOperationStatus2,
  isProjectCapabilities2,
  isOperationReceipt2,
  TRACE_ONLY_PAYLOAD_KEYS2,
  stripTraceMetadata2,
  stableStringify2,
  canonicalPayload2,
  payloadConflict2,
  operationFingerprint2,
  DEFAULT_APPROVAL_MAX_AGE_MS2,
  APPROVAL_CLOCK_SKEW_MS2,
  approvalFreshness2,
  DEFAULT_PUBLIC_VERIFY_HOSTS2,
  DEFAULT_PUBLIC_VERIFY_POLICY2,
  DEFAULT_ARTICLE_HTML_PATH2,
  normalizeArticleHtmlPath2,
  parsePublicVerifySitePolicy2,
  urlMatchesParsedSite2,
  resolvePublicVerifyUrl2,
  isAllowedPublicVerifyUrl2,
  classifyDisallowedPublicRedirect2,
  PUBLIC_TRANSLATION_FORBIDDEN_KEYS2,
  assessPublicArticleTranslation2,
  projectPublicArticleTranslation2,
  publicArticleTranslationPath2,
  expectedPublicTranslationCanonical2,
  resolvePublicTranslationVerifyUrl2,
  approvalMatchesRequest2,
  decideIdempotency2,
  errorCodeFor2,
  classifyOperationError2,
  OperationStatusLedger2,
  REQUIRED_CAPABILITIES_FIELDS2,
  REQUIRED_OPERATION_REQUEST_FIELDS2,
  REQUIRED_RECEIPT_FIELDS2,
  REQUIRED_APPROVAL_BIND_FIELDS2,
  T4_ADMIN_ROLE2,
  INTEGRATION_CATEGORIES2
} from "./chunk-r5zbn94v.js";
import {
  FORMS_API_PREFIX2,
  FORM_HONEYPOT_FIELD2,
  FORM_CONSENT_FIELD2,
  mapErrorCodeToI18nKey2,
  MEDIA_API_PREFIX2,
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
  isAnalyticsAllowed2,
  CANONICAL_LANGUAGES2,
  normalizeLanguageCode2,
  langToOgLocale2,
  createT2,
  COMMERCE_API_PREFIX2,
  CART_API_PREFIX2,
  CART_ID_STORAGE_KEY2,
  SEARCH_API_PREFIX2,
  parseRegionCode2,
  PASSPORT_API_PREFIX2
} from "./chunk-pfhefrkd.js";
import {
  validateBrowserTourInquiry2
} from "./chunk-gq3383vc.js";
import {
  adaptLegacySiteId2
} from "./chunk-hdz2rgvg.js";
import {
  PREFERRED_DESIGN_STORAGE_KEY2,
  PREFERRED_LANGUAGE_STORAGE_KEY2,
  PREFERRED_DESIGN_COOKIE2,
  PREFERRED_LANGUAGE_COOKIE2,
  PREFERRED_REGION_STORAGE_KEY2,
  PREFERRED_REGION_COOKIE2,
  parseStoredDesign2,
  serializeStoredDesign2,
  STUDIO_SITES_API_PREFIX2
} from "./chunk-tjrtg1s1.js";
import {
  fetchAnonymousPublicArticle2,
  verifyPublicArticleTranslation2,
  ProjectMachineClientError2,
  createProjectMachineClient2,
  pollUntilTerminal2
} from "./chunk-t60p2zbf.js";
import {
  normalizeBase2,
  createHttpClient2
} from "./chunk-5em1jsrx.js";
// src/site-client/forms.ts
function extractUtm() {
  if (typeof window === "undefined")
    return {};
  const params = new URLSearchParams(window.location.search);
  const utm = {};
  for (const [key, value] of params) {
    if (key.startsWith("utm_"))
      utm[key] = value;
  }
  return utm;
}
function normalizeBase(apiBase) {
  return apiBase.replace(/\/+$/, "");
}
async function submitForm(req, opts) {
  const fetchImpl = opts.fetch ?? globalThis.fetch;
  const meta = {
    sourceUrl: typeof window !== "undefined" ? window.location.href : "",
    referrer: typeof document !== "undefined" ? document.referrer : "",
    utm: extractUtm(),
    ...req.meta
  };
  try {
    const res = await fetchImpl(`${normalizeBase(opts.apiBase)}${FORMS_API_PREFIX2}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        siteSlug: req.siteSlug,
        formType: req.formType,
        variant: req.variant || "default",
        lang: req.lang || "en",
        data: req.data,
        meta
      })
    });
    const json = await res.json();
    if (res.ok && json.success) {
      return { success: true, requestId: json.requestId ?? 0, requestRef: json.requestRef ?? "" };
    }
    return {
      success: false,
      error: json.error || "Submission failed",
      code: json.code || "UNKNOWN",
      fieldErrors: json.fieldErrors
    };
  } catch {
    return { success: false, error: "Network error. Please try again.", code: "NETWORK" };
  }
}
async function getFormSchema(opts) {
  const fetchImpl = opts.fetch ?? globalThis.fetch;
  const params = new URLSearchParams({
    siteSlug: opts.siteSlug,
    formType: opts.formType,
    variant: opts.variant || "default"
  });
  try {
    const res = await fetchImpl(`${normalizeBase(opts.apiBase)}${FORMS_API_PREFIX2}/schema?${params.toString()}`);
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      return {
        success: false,
        error: json.error || "Failed to load schema",
        code: json.code || "UNKNOWN"
      };
    }
    return await res.json();
  } catch {
    return { success: false, error: "Network error. Please try again.", code: "NETWORK" };
  }
}

// src/site-client/media.ts
async function uploadMedia(file, opts) {
  if (!MEDIA_ALLOWED_TYPES2.includes(file.type)) {
    return { success: false, error: "Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.", code: "INVALID_TYPE" };
  }
  if (file.size > MEDIA_UPLOAD_MAX_BYTES2) {
    return { success: false, error: "File too large. Max size is 10MB.", code: "TOO_LARGE" };
  }
  const body = new FormData;
  body.append("image", file);
  if (opts.siteId != null)
    body.append("site_id", String(opts.siteId));
  if (opts.siteSlug)
    body.append("site", opts.siteSlug);
  if (opts.articleId != null)
    body.append("article_id", String(opts.articleId));
  try {
    const fetchImpl = opts.fetch ?? globalThis.fetch;
    const res = await fetchImpl(`${normalizeBase2(opts.apiBase)}${MEDIA_UPLOAD_PATH2}`, {
      method: "POST",
      body,
      credentials: "include"
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.url) {
      return { success: false, error: json.error || "Upload failed", code: String(res.status) };
    }
    return { success: true, url: json.url, filename: json.filename };
  } catch {
    return { success: false, error: "Network error", code: "NETWORK" };
  }
}

// src/site-client/sites.ts
function f(opts) {
  return opts.fetch ?? globalThis.fetch;
}
async function getSite(slug, opts) {
  try {
    const res = await f(opts)(`${normalizeBase2(opts.apiBase)}${SITES_API_PREFIX2}/${encodeURIComponent(slug)}`);
    if (!res.ok)
      return null;
    const data = await res.json();
    const raw = data.site || data;
    return raw && raw.id !== undefined ? adaptLegacySiteSummary2(raw) : raw;
  } catch {
    return null;
  }
}
async function listHomepageBlocks(siteId, opts) {
  try {
    const idStr = adaptLegacySiteId2(siteId);
    const lang = opts.lang || "en";
    const res = await f(opts)(`${normalizeBase2(opts.apiBase)}${HOMEPAGE_BLOCKS_API_PREFIX2}/site/${encodeURIComponent(idStr)}?lang=${encodeURIComponent(lang)}`);
    if (!res.ok)
      return [];
    const data = await res.json();
    return data.blocks || [];
  } catch {
    return [];
  }
}
async function listArticles(siteSlug, opts) {
  const page = opts.page || 1;
  const limit = opts.limit || 10;
  const language = opts.language || "en";
  const params = new URLSearchParams({
    site: siteSlug,
    page: String(page),
    limit: String(limit),
    language
  });
  try {
    const res = await f(opts)(`${normalizeBase2(opts.apiBase)}${ARTICLES_API_PREFIX2}?${params}`);
    if (!res.ok)
      return { articles: [], total: 0, page, limit };
    const data = await res.json();
    return {
      articles: data.articles || [],
      total: data.pagination?.total ?? data.total ?? 0,
      page: data.pagination?.page ?? page,
      limit: data.pagination?.limit ?? limit
    };
  } catch {
    return { articles: [], total: 0, page, limit };
  }
}
async function getArticle(siteSlug, articleSlug, opts) {
  try {
    const language = opts.language || "en";
    const res = await f(opts)(`${normalizeBase2(opts.apiBase)}${ARTICLES_API_PREFIX2}/${encodeURIComponent(articleSlug)}?language=${encodeURIComponent(language)}`, { headers: { "x-site-slug": siteSlug } });
    if (!res.ok)
      return null;
    const data = await res.json();
    return data.article || data;
  } catch {
    return null;
  }
}
async function getCustomPage(siteSlug, pageSlug, opts) {
  try {
    const lang = opts.lang || "en";
    const res = await f(opts)(`${normalizeBase2(opts.apiBase)}${SITES_API_PREFIX2}/${encodeURIComponent(siteSlug)}/pages/${encodeURIComponent(pageSlug)}?lang=${encodeURIComponent(lang)}`);
    if (!res.ok)
      return null;
    const data = await res.json();
    return data.page || null;
  } catch {
    return null;
  }
}
async function listCustomPages(siteSlug, opts) {
  try {
    const res = await f(opts)(`${normalizeBase2(opts.apiBase)}${SITES_API_PREFIX2}/${encodeURIComponent(siteSlug)}/pages`);
    if (!res.ok)
      return [];
    const data = await res.json();
    return data.pages || [];
  } catch {
    return [];
  }
}
async function getSiteCopy(siteSlug, opts) {
  const lang = opts.lang || "en";
  try {
    const res = await f(opts)(`${normalizeBase2(opts.apiBase)}${SITE_CONTENT_API_PREFIX2}/site/${encodeURIComponent(siteSlug)}?lang=${encodeURIComponent(lang)}`);
    if (!res.ok)
      return { siteSlug, language: lang, content: {} };
    const data = await res.json();
    return {
      siteSlug,
      language: data.language || lang,
      content: data.content && typeof data.content === "object" ? data.content : {}
    };
  } catch {
    return { siteSlug, language: lang, content: {} };
  }
}
async function getStructuredContent(siteSlug, contentKey, opts) {
  const lang = opts.lang || "en";
  try {
    const res = await f(opts)(`${normalizeBase2(opts.apiBase)}${SITES_API_PREFIX2}/${encodeURIComponent(siteSlug)}/content/${encodeURIComponent(contentKey)}?lang=${encodeURIComponent(lang)}`);
    if (!res.ok)
      return null;
    const data = await res.json();
    return data.content ?? null;
  } catch {
    return null;
  }
}
async function getUiTranslations(lang, opts) {
  try {
    const site = opts.siteSlug ? `?site=${encodeURIComponent(opts.siteSlug)}` : "";
    const res = await f(opts)(`${normalizeBase2(opts.apiBase)}${TRANSLATIONS_API_PREFIX2}/ui/${encodeURIComponent(lang)}${site}`);
    if (!res.ok)
      return {};
    const data = await res.json();
    if (data.translations && typeof data.translations === "object")
      return data.translations;
    const { translations: _t, ...rest } = data;
    return rest;
  } catch {
    return {};
  }
}
async function listRelatedArticles(siteSlug, articleSlug, opts) {
  const language = opts.language || "en";
  const limit = opts.limit || 3;
  try {
    const res = await f(opts)(`${normalizeBase2(opts.apiBase)}${ARTICLES_API_PREFIX2}/${encodeURIComponent(articleSlug)}/related?limit=${limit}&lang=${encodeURIComponent(language)}`, { headers: { "x-site-slug": siteSlug } });
    if (!res.ok)
      return [];
    const data = await res.json();
    return data.related || data.articles || [];
  } catch {
    return [];
  }
}

// src/site-client/auth.ts
var AUTH_PATH = "/api/auth";
function withAuthPath(url) {
  const trimmed = url.replace(/\/+$/, "");
  if (!trimmed)
    return AUTH_PATH;
  if (trimmed === AUTH_PATH || trimmed.endsWith(AUTH_PATH))
    return trimmed;
  return `${trimmed}${AUTH_PATH}`;
}
function resolveAuthBaseURL(baseURL) {
  const trimmed = String(baseURL || "").trim().replace(/\/+$/, "");
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed))
    return withAuthPath(trimmed);
  const path = trimmed ? trimmed.startsWith("/") ? trimmed : `/${trimmed}` : "";
  if (typeof window !== "undefined" && window.location?.origin) {
    return withAuthPath(`${window.location.origin}${path}`);
  }
  return withAuthPath(trimmed);
}
async function loadAuthClient(baseURL) {
  const mod = await import("better-auth/client");
  return mod.createAuthClient({ baseURL: resolveAuthBaseURL(baseURL) });
}
async function signInEmail(baseURL, payload) {
  const auth = await loadAuthClient(baseURL);
  return auth.signIn.email({ email: payload.email, password: payload.password });
}
async function signUpEmail(baseURL, payload) {
  const auth = await loadAuthClient(baseURL);
  return auth.signUp.email({
    email: payload.email,
    password: payload.password,
    name: payload.name || payload.email.split("@")[0] || "User"
  });
}
async function signOut(baseURL) {
  const auth = await loadAuthClient(baseURL);
  return auth.signOut();
}
async function getSession(baseURL) {
  const auth = await loadAuthClient(baseURL);
  const result = await auth.getSession();
  const user = result.data?.user;
  return user ?? null;
}

// src/site-client/consent.ts
function readCookieConsent() {
  if (typeof localStorage === "undefined")
    return null;
  const raw = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY2);
  if (raw === "accepted" || raw === "all")
    return "accepted";
  if (raw === "declined" || raw === "essential")
    return "declined";
  return null;
}
function writeCookieConsent(value) {
  if (typeof localStorage === "undefined")
    return;
  localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY2, value);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_EVENT2, { detail: { value } }));
  }
}
function analyticsConsentGranted() {
  return isAnalyticsAllowed2(readCookieConsent());
}

// src/site-client/analytics.ts
var COMMERCE_ANALYTICS_EVENTS = [
  "page_view",
  "view_product",
  "view_collection",
  "search",
  "select_product",
  "add_to_cart",
  "remove_from_cart",
  "begin_checkout",
  "newsletter_signup",
  "contact_submit",
  "generate_lead"
];
var EDITORIAL_ANALYTICS_EVENTS = [
  "article_opened",
  "article_open",
  "article_read_25",
  "article_read_50",
  "article_read_75",
  "article_complete",
  "source_open",
  "share",
  "filter_change",
  "search_result_open",
  "project_open",
  "topic_open",
  "signal_open",
  "topic_selected",
  "search_submitted",
  "recommendation_viewed",
  "partner_cta_clicked",
  "provider_opened",
  "provider_referral_submitted",
  "newsletter_submitted"
];
var CATALOGUE_ANALYTICS_EVENTS = [
  "search_used",
  "ingredient_viewed",
  "guide_viewed",
  "product_viewed",
  "region_changed",
  "affiliate_clicked",
  "comparison_opened",
  "product_saved",
  "newsletter_started",
  "newsletter_subscribed"
];
var DISCOVERY_ANALYTICS_EVENTS = [
  "discovery_item_impression",
  "discovery_item_open",
  "product_view",
  "brand_view",
  "look_view",
  "story_view",
  "save",
  "unsave",
  "affiliate_click",
  "search",
  "filter_apply",
  "collection_open",
  "alternative_open",
  "share"
];
function push(payload) {
  if (typeof window === "undefined")
    return;
  if (!analyticsConsentGranted())
    return;
  try {
    const w = window;
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({
      page_location: window.location.href,
      page_path: window.location.pathname,
      page_title: document.title,
      ...payload
    });
  } catch {}
}
function trackLead(input) {
  push({
    event: "generate_lead",
    site_name: input.siteName,
    form_name: input.formName || "contact_form"
  });
}
function trackEvent(event, extra) {
  push({ event, ...extra });
}
function stringifyItem(item) {
  const out = { item_id: item.item_id };
  if (item.item_name)
    out.item_name = item.item_name;
  if (item.item_variant)
    out.item_variant = item.item_variant;
  if (item.item_category)
    out.item_category = item.item_category;
  if (item.price)
    out.price = item.price;
  if (item.quantity)
    out.quantity = item.quantity;
  return out;
}
function trackPageView(extra) {
  trackEvent("page_view", extra);
}
function trackViewProduct(item, extra) {
  trackEvent("view_product", { ...stringifyItem(item), ...extra });
}
function trackViewCollection(slug, extra) {
  trackEvent("view_collection", { item_id: slug, ...extra });
}
function trackSearch(query, extra) {
  trackEvent("search", { search_term: query, ...extra });
}
function trackSelectProduct(item, extra) {
  trackEvent("select_product", { ...stringifyItem(item), ...extra });
}
function trackAddToCart(item, extra) {
  trackEvent("add_to_cart", { ...stringifyItem(item), ...extra });
}
function trackRemoveFromCart(item, extra) {
  trackEvent("remove_from_cart", { ...stringifyItem(item), ...extra });
}
function trackBeginCheckout(extra) {
  trackEvent("begin_checkout", extra);
}
function trackArticleOpened(slug, extra) {
  trackEvent("article_opened", { item_id: slug, ...extra });
  trackEvent("article_open", { item_id: slug, ...extra });
}
function trackArticleRead(slug, pct, extra) {
  const event = pct === 100 ? "article_complete" : `article_read_${pct}`;
  trackEvent(event, { item_id: slug, ...extra });
}
function trackSourceOpen(url, extra) {
  trackEvent("source_open", { item_id: url, ...extra });
}
function trackShare(channel, extra) {
  trackEvent("share", { source: channel, ...extra });
}
function trackFilterChange(key, value, extra) {
  trackEvent("filter_change", { item_id: key, item_variant: value, ...extra });
}
function trackSearchResultOpen(slug, extra) {
  trackEvent("search_result_open", { item_id: slug, ...extra });
}
function trackProjectOpen(slug, extra) {
  trackEvent("project_open", { item_id: slug, ...extra });
}
function trackTopicOpen(slug, extra) {
  trackEvent("topic_open", { item_id: slug, ...extra });
}
function trackSignalOpen(slug, extra) {
  trackEvent("signal_open", { item_id: slug, ...extra });
}
function trackTopicSelected(slug, extra) {
  trackEvent("topic_selected", { item_id: slug, ...extra });
}
function trackRecommendationViewed(slug, extra) {
  trackEvent("recommendation_viewed", { item_id: slug, ...extra });
}
function trackPartnerCtaClicked(item, extra) {
  trackEvent("partner_cta_clicked", { ...stringifyItem(item), ...extra });
}
function trackProviderOpened(slug, extra) {
  trackEvent("provider_opened", { item_id: slug, ...extra });
}
function trackProviderReferralSubmitted(slug, extra) {
  trackEvent("provider_referral_submitted", { item_id: slug, ...extra });
}
function trackNewsletterSubmitted(extra) {
  trackEvent("newsletter_submitted", extra);
}
function trackIngredientViewed(slug, extra) {
  trackEvent("ingredient_viewed", { item_id: slug, ...extra });
}
function trackGuideViewed(slug, extra) {
  trackEvent("guide_viewed", { item_id: slug, ...extra });
}
function trackProductViewed(slug, extra) {
  trackEvent("product_viewed", { item_id: slug, ...extra });
}
function trackRegionChanged(region, extra) {
  trackEvent("region_changed", { region, ...extra });
}
function trackAffiliateClicked(input) {
  trackEvent("affiliate_clicked", {
    item_id: input.productId,
    merchant: input.merchantId,
    region: input.region,
    placement: input.placement,
    guide_id: input.guideId,
    ingredient_id: input.ingredientId,
    offer_id: input.offerId,
    source: input.sourcePage
  });
  trackEvent("affiliate_click", {
    item_id: input.productId,
    merchant: input.merchantId,
    placement: input.placement,
    offer_id: input.offerId
  });
}
function trackDiscovery(event, extra) {
  trackEvent(event, extra);
}
function trackComparisonOpened(slug, extra) {
  trackEvent("comparison_opened", { item_id: slug, ...extra });
}
function trackProductSaved(slug, extra) {
  trackEvent("product_saved", { item_id: slug, ...extra });
}
function trackSearchUsed(query, extra) {
  trackEvent("search_used", { search_term: query, ...extra });
}
function trackNewsletterStarted(extra) {
  trackEvent("newsletter_started", extra);
}

// src/site-client/commerce.ts
function fail(error, code, retryable = false) {
  return { success: false, error, code, retryable };
}
async function parseJson(res) {
  try {
    const json = await res.json();
    if (res.ok && json.success && "data" in json) {
      return { success: true, data: json.data };
    }
    if (res.ok && json.data) {
      return { success: true, data: json.data };
    }
    return fail(json.error || (res.status === 404 ? "Not found" : "Request failed"), json.code || (res.status === 404 ? "NOT_FOUND" : "UNKNOWN"), res.status >= 500);
  } catch {
    return fail("Network error. Please try again.", "NETWORK", true);
  }
}
function cartStorageKey(siteSlug) {
  return `${CART_ID_STORAGE_KEY2}:${siteSlug}`;
}
function readStoredCartId(siteSlug) {
  if (typeof localStorage === "undefined")
    return null;
  try {
    return localStorage.getItem(cartStorageKey(siteSlug));
  } catch {
    return null;
  }
}
function writeStoredCartId(siteSlug, cartId) {
  if (typeof localStorage === "undefined")
    return;
  try {
    localStorage.setItem(cartStorageKey(siteSlug), cartId);
  } catch {}
}
function createCommerceClient(opts) {
  const fetchImpl = opts.fetch ?? globalThis.fetch;
  const base = normalizeBase2(opts.apiBase);
  async function request(path, init) {
    try {
      const res = await fetchImpl(`${base}${path}`, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          ...init?.headers ?? {}
        }
      });
      return parseJson(res);
    } catch {
      return fail("Network error. Please try again.", "NETWORK", true);
    }
  }
  return {
    products: {
      list(query = {}) {
        const params = new URLSearchParams;
        if (query.category)
          params.set("category", query.category);
        if (query.collection)
          params.set("collection", query.collection);
        if (query.sort)
          params.set("sort", query.sort);
        if (query.q)
          params.set("q", query.q);
        const qs = params.toString();
        return request(`${COMMERCE_API_PREFIX2}/products${qs ? `?${qs}` : ""}`);
      },
      get(slug) {
        return request(`${COMMERCE_API_PREFIX2}/products/${encodeURIComponent(slug)}`);
      }
    },
    collections: {
      list() {
        return request(`${COMMERCE_API_PREFIX2}/collections`);
      },
      get(slug) {
        return request(`${COMMERCE_API_PREFIX2}/collections/${encodeURIComponent(slug)}`);
      }
    },
    cart: {
      get(cartId = readStoredCartId(opts.siteSlug)) {
        const qs = cartId ? `?cartId=${encodeURIComponent(cartId)}` : "";
        return request(`${CART_API_PREFIX2}${qs}`);
      },
      async add(input) {
        const cartId = input.cartId ?? readStoredCartId(opts.siteSlug) ?? undefined;
        const result = await request(`${CART_API_PREFIX2}/items`, {
          method: "POST",
          body: JSON.stringify({
            cartId,
            variantId: input.variantId,
            quantity: input.quantity ?? 1
          })
        });
        if (result.success)
          writeStoredCartId(opts.siteSlug, result.data.id);
        return result;
      },
      update(input) {
        const cartId = input.cartId ?? readStoredCartId(opts.siteSlug);
        return request(`${CART_API_PREFIX2}/items/${encodeURIComponent(input.lineId)}`, {
          method: "PATCH",
          body: JSON.stringify({ cartId, quantity: input.quantity })
        });
      },
      remove(input) {
        const cartId = input.cartId ?? readStoredCartId(opts.siteSlug);
        const qs = cartId ? `?cartId=${encodeURIComponent(cartId)}` : "";
        return request(`${CART_API_PREFIX2}/items/${encodeURIComponent(input.lineId)}${qs}`, {
          method: "DELETE"
        });
      },
      checkout(cartId = readStoredCartId(opts.siteSlug)) {
        return request(`${COMMERCE_API_PREFIX2}/checkout`, {
          method: "POST",
          body: JSON.stringify({ cartId })
        });
      }
    }
  };
}

// src/site-client/passport.ts
async function json(res) {
  const resolved = await res;
  const data = await resolved.json().catch(() => ({}));
  if (!resolved.ok)
    throw new Error(data.error || `passport ${resolved.status}`);
  return data;
}
function createPassportClient(opts) {
  const fetchImpl = opts.fetch ?? globalThis.fetch;
  const base = normalizeBase2(opts.apiBase);
  function qs(timeframe) {
    if (!timeframe || timeframe.kind === "lifetime")
      return "timeframe=lifetime";
    if (timeframe.kind === "this_year")
      return "timeframe=this_year";
    if (timeframe.kind === "last_year")
      return "timeframe=last_year";
    return `year=${timeframe.year ?? new Date().getUTCFullYear()}`;
  }
  function request(path, init) {
    return fetchImpl(`${base}${PASSPORT_API_PREFIX2}${path}`, {
      credentials: "include",
      ...init,
      headers: { ...init?.headers ?? {} }
    });
  }
  return {
    geo(q) {
      return json(request(`/geo?q=${encodeURIComponent(q)}`));
    },
    me(timeframe) {
      return json(request(`/me?${qs(timeframe)}`));
    },
    year(year) {
      return json(request(`/year/${year}`));
    },
    createVisit(body) {
      return json(request(`/visits`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body)
      }));
    },
    updateVisit(id, body) {
      return json(request(`/visits/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body)
      }));
    },
    deleteVisit(id) {
      return json(request(`/visits/${id}`, { method: "DELETE" }));
    },
    setRating(body) {
      return json(request(`/ratings`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body)
      }));
    },
    respondSuggestion(id, accept) {
      return json(request(`/suggestions/${id}/respond`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ accept })
      }));
    },
    createShare(body) {
      return json(request(`/shares`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body)
      }));
    },
    getShare(token) {
      return json(request(`/shares/${token}`));
    },
    createPoll(body) {
      return json(request(`/polls`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body)
      }));
    },
    getPoll(token) {
      return json(request(`/polls/${token}`));
    },
    votePoll(token, optionId) {
      return json(request(`/polls/${token}/vote`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ optionId })
      }));
    },
    publicProfile(username) {
      return json(request(`/u/${encodeURIComponent(username)}`));
    },
    destination(slug) {
      return json(request(`/destination/${encodeURIComponent(slug)}`));
    }
  };
}

// src/site-client/search.ts
async function querySearch(input, opts) {
  const fetchImpl = opts.fetch ?? globalThis.fetch;
  const params = new URLSearchParams({ q: input.q });
  if (input.types?.length)
    params.set("types", input.types.join(","));
  if (input.page)
    params.set("page", String(input.page));
  if (input.limit)
    params.set("limit", String(input.limit));
  try {
    const res = await fetchImpl(`${normalizeBase2(opts.apiBase)}${SEARCH_API_PREFIX2}?${params}`);
    const json = await res.json();
    if (res.ok && json.data)
      return { success: true, data: json.data };
    return {
      success: false,
      error: json.error || "Search failed",
      code: json.code || "UNKNOWN",
      retryable: res.status >= 500
    };
  } catch {
    return { success: false, error: "Network error. Please try again.", code: "NETWORK", retryable: true };
  }
}

// src/site-client/create-client.ts
function asEmail(payload) {
  return typeof payload === "string" ? payload : payload.email;
}
function createWebsClient(opts) {
  const fetchImpl = opts.fetch ?? globalThis.fetch;
  const formsOpts = { apiBase: opts.apiBase, fetch: fetchImpl };
  const mediaOrigin = (opts.mediaOrigin ?? `${opts.apiBase.replace(/\/+$/, "")}${MEDIA_API_PREFIX2}`).replace(/\/+$/, "");
  return {
    siteSlug: opts.siteSlug,
    apiBase: opts.apiBase,
    siteId: opts.siteId !== undefined ? adaptLegacySiteId2(opts.siteId) : undefined,
    sitesApiPrefix: opts.apiMode === "studio" ? STUDIO_SITES_API_PREFIX2 : SITES_API_PREFIX2,
    forms: {
      submit(req) {
        return submitForm({ ...req, siteSlug: req.siteSlug ?? opts.siteSlug }, formsOpts);
      },
      submitContact(payload, extra) {
        const data = {
          name: payload.name,
          email: payload.email,
          message: payload.message,
          [FORM_HONEYPOT_FIELD2]: payload.honeypot ?? ""
        };
        if (payload.phone)
          data.phone = payload.phone;
        if (payload.consent)
          data[FORM_CONSENT_FIELD2] = payload.consent;
        return submitForm({
          siteSlug: opts.siteSlug,
          formType: "contact",
          lang: extra?.lang,
          variant: extra?.variant,
          data
        }, formsOpts);
      },
      submitInquiry(payload, extra) {
        const data = {
          name: payload.name,
          email: payload.email,
          message: payload.message
        };
        if (payload.budget)
          data.budget = payload.budget;
        if (payload.projectType)
          data.projectType = payload.projectType;
        if (payload.consent)
          data[FORM_CONSENT_FIELD2] = payload.consent;
        return submitForm({
          siteSlug: opts.siteSlug,
          formType: "inquiry",
          lang: extra?.lang,
          variant: extra?.variant,
          data
        }, formsOpts);
      },
      submitNewsletter(payload, extra) {
        return submitForm({
          siteSlug: opts.siteSlug,
          formType: "newsletter",
          lang: extra?.lang,
          variant: extra?.variant,
          data: { email: asEmail(payload) }
        }, formsOpts);
      },
      submitReferral(payload, extra) {
        const data = {
          name: payload.name,
          email: payload.email,
          message: payload.message
        };
        if (payload.providerName)
          data.providerName = payload.providerName;
        if (payload.relationship)
          data.relationship = payload.relationship;
        if (payload.consent)
          data[FORM_CONSENT_FIELD2] = payload.consent;
        return submitForm({
          siteSlug: opts.siteSlug,
          formType: "referral",
          lang: extra?.lang,
          variant: extra?.variant,
          data
        }, formsOpts);
      },
      submitBooking(payload, extra) {
        return submitForm({
          siteSlug: opts.siteSlug,
          formType: "booking",
          lang: extra?.lang,
          variant: extra?.variant,
          data: {
            name: payload.name,
            email: payload.email,
            phone: payload.phone ?? "",
            checkIn: payload.checkIn ?? "",
            checkOut: payload.checkOut ?? "",
            adults: String(payload.adults ?? 1),
            children: String(payload.children ?? 0),
            message: payload.message ?? "",
            guestName: payload.name,
            guestEmail: payload.email,
            consent: payload.consent ?? "true"
          }
        }, formsOpts);
      },
      submitTourInquiry(payload, extra) {
        const clean = validateBrowserTourInquiry2(payload);
        const data = {
          tourId: clean.tourId,
          tourTitle: clean.tourTitle,
          adults: String(clean.adults),
          children: String(clean.children),
          name: clean.name,
          channel: clean.channel,
          source: clean.source,
          locale: clean.locale,
          marketingConsent: String(clean.marketingConsent)
        };
        if (clean.dateFrom)
          data.dateFrom = clean.dateFrom;
        if (clean.dateTo)
          data.dateTo = clean.dateTo;
        if (clean.phone)
          data.phone = clean.phone;
        if (clean.email)
          data.email = clean.email;
        if (clean.notes)
          data.notes = clean.notes;
        if (extra?.eventId)
          data.eventId = extra.eventId;
        return submitForm({
          siteSlug: opts.siteSlug,
          formType: "tour_inquiry",
          lang: extra?.lang ?? clean.locale,
          variant: extra?.variant,
          data
        }, formsOpts);
      },
      getSchema(formType, variant) {
        return getFormSchema({
          ...formsOpts,
          siteSlug: opts.siteSlug,
          formType,
          variant
        });
      }
    },
    sites: {
      get(slug = opts.siteSlug) {
        return getSite(slug, formsOpts);
      },
      homepage(siteId, lang) {
        return listHomepageBlocks(siteId, { ...formsOpts, lang });
      },
      pages: {
        list() {
          return listCustomPages(opts.siteSlug, formsOpts);
        },
        get(pageSlug, lang) {
          return getCustomPage(opts.siteSlug, pageSlug, { ...formsOpts, lang });
        }
      },
      copy(lang) {
        return getSiteCopy(opts.siteSlug, { ...formsOpts, lang });
      },
      structured(key, lang) {
        return getStructuredContent(opts.siteSlug, key, { ...formsOpts, lang });
      },
      translations(lang) {
        return getUiTranslations(lang, { ...formsOpts, siteSlug: opts.siteSlug });
      }
    },
    articles: {
      list(extra) {
        return listArticles(opts.siteSlug, { ...formsOpts, ...extra });
      },
      get(articleSlug, language) {
        return getArticle(opts.siteSlug, articleSlug, { ...formsOpts, language });
      },
      related(articleSlug, extra) {
        return listRelatedArticles(opts.siteSlug, articleSlug, { ...formsOpts, ...extra });
      }
    },
    media: {
      url(objectKey) {
        return buildMediaUrl2(mediaOrigin, objectKey);
      },
      upload(file, extra) {
        return uploadMedia(file, {
          apiBase: opts.apiBase,
          fetch: fetchImpl,
          siteSlug: opts.siteSlug,
          siteId: extra?.siteId ?? opts.siteId,
          articleId: extra?.articleId
        });
      }
    },
    auth: {
      createClient() {
        return loadAuthClient(opts.apiBase);
      },
      signInEmail(payload) {
        return signInEmail(opts.apiBase, payload);
      },
      signUpEmail(payload) {
        return signUpEmail(opts.apiBase, payload);
      },
      signOut() {
        return signOut(opts.apiBase);
      },
      session() {
        return getSession(opts.apiBase);
      }
    },
    checkout: {
      redirect(url) {
        if (typeof window !== "undefined")
          window.location.assign(url);
      }
    },
    commerce: createCommerceClient({
      apiBase: opts.apiBase,
      fetch: fetchImpl,
      siteSlug: opts.siteSlug
    }),
    search: {
      query(input) {
        return querySearch(input, formsOpts);
      }
    },
    passport: createPassportClient({
      apiBase: opts.apiBase,
      fetch: fetchImpl
    }),
    analytics: {
      lead(formName) {
        trackLead({ siteName: opts.siteSlug, formName });
      },
      event(name, extra) {
        trackEvent(name, { site_name: opts.siteSlug, ...extra });
      },
      pageView() {
        trackPageView({ site_name: opts.siteSlug });
      },
      viewProduct(item) {
        trackViewProduct(item, { site_name: opts.siteSlug });
      },
      viewCollection(slug) {
        trackViewCollection(slug, { site_name: opts.siteSlug });
      },
      search(query) {
        trackSearch(query, { site_name: opts.siteSlug });
      },
      selectProduct(item) {
        trackSelectProduct(item, { site_name: opts.siteSlug });
      },
      addToCart(item) {
        trackAddToCart(item, { site_name: opts.siteSlug });
      },
      removeFromCart(item) {
        trackRemoveFromCart(item, { site_name: opts.siteSlug });
      },
      beginCheckout() {
        trackBeginCheckout({ site_name: opts.siteSlug });
      },
      articleOpened(slug) {
        trackArticleOpened(slug, { site_name: opts.siteSlug });
      },
      topicSelected(slug) {
        trackTopicSelected(slug, { site_name: opts.siteSlug });
      },
      recommendationViewed(slug) {
        trackRecommendationViewed(slug, { site_name: opts.siteSlug });
      },
      partnerCta(item) {
        trackPartnerCtaClicked(item, { site_name: opts.siteSlug });
      },
      providerOpened(slug) {
        trackProviderOpened(slug, { site_name: opts.siteSlug });
      },
      providerReferral(slug) {
        trackProviderReferralSubmitted(slug, { site_name: opts.siteSlug });
      },
      newsletterSubmitted() {
        trackNewsletterSubmitted({ site_name: opts.siteSlug });
      }
    }
  };
}
// src/site-client/prefs.ts
var YEAR = 60 * 60 * 24 * 365;
function writeCookie(name, value) {
  if (typeof document === "undefined")
    return;
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${YEAR}; SameSite=Lax`;
}
function readPreferredMode() {
  if (typeof localStorage === "undefined")
    return null;
  return parseStoredDesign2(localStorage.getItem(PREFERRED_DESIGN_STORAGE_KEY2));
}
function writePreferredMode(mode) {
  const value = serializeStoredDesign2(mode);
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(PREFERRED_DESIGN_STORAGE_KEY2, value);
  }
  writeCookie(PREFERRED_DESIGN_COOKIE2, value);
}
function readPreferredLang() {
  if (typeof localStorage === "undefined")
    return null;
  const raw = localStorage.getItem(PREFERRED_LANGUAGE_STORAGE_KEY2)?.trim().toLowerCase();
  return raw || null;
}
function writePreferredLang(code) {
  const value = String(code || "").trim().toLowerCase();
  if (!value)
    return;
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(PREFERRED_LANGUAGE_STORAGE_KEY2, value);
  }
  writeCookie(PREFERRED_LANGUAGE_COOKIE2, value);
}
function readPreferredRegion(fallback = "EU") {
  if (typeof localStorage === "undefined")
    return fallback;
  return parseRegionCode2(localStorage.getItem(PREFERRED_REGION_STORAGE_KEY2), fallback);
}
function writePreferredRegion(region) {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(PREFERRED_REGION_STORAGE_KEY2, region);
  }
  writeCookie(PREFERRED_REGION_COOKIE2, region);
}
export {
  ADMIN_BFF_CAPABILITIES_PATH_TEMPLATE2 as ADMIN_BFF_CAPABILITIES_PATH_TEMPLATE,
  APPROVAL_AUTHORITIES2 as APPROVAL_AUTHORITIES,
  APPROVAL_CLOCK_SKEW_MS2 as APPROVAL_CLOCK_SKEW_MS,
  ARTICLE_TRANSLATION_OPERATION_IDS2 as ARTICLE_TRANSLATION_OPERATION_IDS,
  CANONICAL_LANGUAGES2 as CANONICAL_LANGUAGES,
  CATALOGUE_ANALYTICS_EVENTS,
  CLIENT_POLL_TIMEOUT_MESSAGE2 as CLIENT_POLL_TIMEOUT_MESSAGE,
  COMMERCE_ANALYTICS_EVENTS,
  CREDENTIAL_DISPLAY_STATES2 as CREDENTIAL_DISPLAY_STATES,
  DEFAULT_APPROVAL_MAX_AGE_MS2 as DEFAULT_APPROVAL_MAX_AGE_MS,
  DEFAULT_ARTICLE_HTML_PATH2 as DEFAULT_ARTICLE_HTML_PATH,
  DEFAULT_PUBLIC_VERIFY_HOSTS2 as DEFAULT_PUBLIC_VERIFY_HOSTS,
  DEFAULT_PUBLIC_VERIFY_POLICY2 as DEFAULT_PUBLIC_VERIFY_POLICY,
  DISCOVERY_ANALYTICS_EVENTS,
  DISCOVERY_STATES2 as DISCOVERY_STATES,
  DRAFT_CONTRACT_VERSION2 as DRAFT_CONTRACT_VERSION,
  EDITORIAL_ANALYTICS_EVENTS,
  FORBIDDEN_SHARED_DISCOVER_PATH2 as FORBIDDEN_SHARED_DISCOVER_PATH,
  INTEGRATION_CATEGORIES2 as INTEGRATION_CATEGORIES,
  M1_OPERATION_IDS2 as M1_OPERATION_IDS,
  M2M_AUTHORIZATION_HEADER2 as M2M_AUTHORIZATION_HEADER,
  M2M_AUTHORIZATION_SCHEME2 as M2M_AUTHORIZATION_SCHEME,
  MACHINE_SCOPES2 as MACHINE_SCOPES,
  NEXT_MILESTONE_OPERATION_IDS2 as NEXT_MILESTONE_OPERATION_IDS,
  NON_TERMINAL_OPERATION_STATUSES2 as NON_TERMINAL_OPERATION_STATUSES,
  OPERATIONS_PATH2 as OPERATIONS_PATH,
  OPERATION_STATUSES2 as OPERATION_STATUSES,
  OperationStatusLedger2 as OperationStatusLedger,
  PACKAGE_NAME2 as PACKAGE_NAME,
  PACKAGE_VERSION2 as PACKAGE_VERSION,
  PROJECT_CAPABILITIES_PATH2 as PROJECT_CAPABILITIES_PATH,
  PROJECT_MACHINE_CONTRACT_VERSION2 as PROJECT_MACHINE_CONTRACT_VERSION,
  PUBLIC_TRANSLATION_FORBIDDEN_KEYS2 as PUBLIC_TRANSLATION_FORBIDDEN_KEYS,
  ProjectMachineClientError2 as ProjectMachineClientError,
  RELEASE_GITHUB_PIN2 as RELEASE_GITHUB_PIN,
  RELEASE_GIT_TAG2 as RELEASE_GIT_TAG,
  REQUIRED_APPROVAL_BINDING_FIELDS2 as REQUIRED_APPROVAL_BINDING_FIELDS,
  REQUIRED_APPROVAL_BIND_FIELDS2 as REQUIRED_APPROVAL_BIND_FIELDS,
  REQUIRED_CAPABILITIES_FIELDS2 as REQUIRED_CAPABILITIES_FIELDS,
  REQUIRED_OPERATION_REQUEST_FIELDS2 as REQUIRED_OPERATION_REQUEST_FIELDS,
  REQUIRED_RECEIPT_FIELDS2 as REQUIRED_RECEIPT_FIELDS,
  SOURCE_ARTICLE_REVISION_CAS2 as SOURCE_ARTICLE_REVISION_CAS,
  T4_ADMIN_ROLE2 as T4_ADMIN_ROLE,
  TERMINAL_OPERATION_STATUSES2 as TERMINAL_OPERATION_STATUSES,
  TERMINAL_RECEIPT_STATUSES2 as TERMINAL_RECEIPT_STATUSES,
  TRACE_ONLY_PAYLOAD_KEYS2 as TRACE_ONLY_PAYLOAD_KEYS,
  UNRATIFIED_RELEASE_VERSION2 as UNRATIFIED_RELEASE_VERSION,
  adminBffCapabilitiesPath2 as adminBffCapabilitiesPath,
  analyticsConsentGranted,
  approvalFreshness2 as approvalFreshness,
  approvalMatchesRequest2 as approvalMatchesRequest,
  articleTranslationRequiresApproval2 as articleTranslationRequiresApproval,
  articleTranslationResourceId2 as articleTranslationResourceId,
  assessPublicArticleTranslation2 as assessPublicArticleTranslation,
  bearerAuthorizationHeader2 as bearerAuthorizationHeader,
  canonicalPayload2 as canonicalPayload,
  canonicalizeArticleLocale2 as canonicalizeArticleLocale,
  classifyContractPin2 as classifyContractPin,
  classifyDisallowedPublicRedirect2 as classifyDisallowedPublicRedirect,
  classifyDiscoveryState2 as classifyDiscoveryState,
  classifyOperationError2 as classifyOperationError,
  createCommerceClient,
  createHttpClient2 as createHttpClient,
  createPassportClient,
  createProjectMachineClient2 as createProjectMachineClient,
  createWebsClient as createSiteClient,
  createT2 as createT,
  createWebsClient,
  decideIdempotency2 as decideIdempotency,
  errorCodeFor2 as errorCodeFor,
  expectedPublicTranslationCanonical2 as expectedPublicTranslationCanonical,
  fetchAnonymousPublicArticle2 as fetchAnonymousPublicArticle,
  getArticle,
  getCustomPage,
  getFormSchema,
  getSite,
  getSiteCopy,
  getStructuredContent,
  getUiTranslations,
  isAllowedApprovalAuthority2 as isAllowedApprovalAuthority,
  isAllowedContractPin2 as isAllowedContractPin,
  isAllowedPublicVerifyUrl2 as isAllowedPublicVerifyUrl,
  isArticleTranslationOperation2 as isArticleTranslationOperation,
  isDraftContractVersion2 as isDraftContractVersion,
  isForbiddenApprovalBoolean2 as isForbiddenApprovalBoolean,
  isM1Operation2 as isM1Operation,
  isOpaqueRevision2 as isOpaqueRevision,
  isOperationReceipt2 as isOperationReceipt,
  isOperationStatus2 as isOperationStatus,
  isProjectCapabilities2 as isProjectCapabilities,
  isRejected2 as isRejected,
  isTerminalReceipt2 as isTerminalReceipt,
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
  listArticles,
  listCustomPages,
  listHomepageBlocks,
  listRelatedArticles,
  mapErrorCodeToI18nKey2 as mapErrorCodeToI18nKey,
  normalizeArticleHtmlPath2 as normalizeArticleHtmlPath,
  normalizeBase2 as normalizeBase,
  normalizeLanguageCode2 as normalizeLanguageCode,
  operationFingerprint2 as operationFingerprint,
  operationReceiptPath2 as operationReceiptPath,
  parseArticleTranslationResourceId2 as parseArticleTranslationResourceId,
  parsePublicVerifySitePolicy2 as parsePublicVerifySitePolicy,
  parseServiceCredentialAuthorization2 as parseServiceCredentialAuthorization,
  payloadConflict2 as payloadConflict,
  pollUntilTerminal2 as pollUntilTerminal,
  projectPublicArticleTranslation2 as projectPublicArticleTranslation,
  publicArticleTranslationPath2 as publicArticleTranslationPath,
  querySearch,
  readArticleTranslationCapability2 as readArticleTranslationCapability,
  readCookieConsent,
  readPreferredLang,
  readPreferredMode,
  readPreferredRegion,
  readSourceArticleRevision2 as readSourceArticleRevision,
  readStoredCartId,
  redactCredential2 as redactCredential,
  rejectNumericRevision2 as rejectNumericRevision,
  requiredScopeForOperation2 as requiredScopeForOperation,
  resolveCanonicalHost2 as resolveCanonicalHost,
  resolvePublicTranslationVerifyUrl2 as resolvePublicTranslationVerifyUrl,
  resolvePublicVerifyUrl2 as resolvePublicVerifyUrl,
  resourceKey2 as resourceKey,
  resourceMatchesBinding2 as resourceMatchesBinding,
  schemaVersion2 as schemaVersion,
  scopeAllows2 as scopeAllows,
  stableStringify2 as stableStringify,
  stripTraceMetadata2 as stripTraceMetadata,
  submitForm,
  trackAddToCart,
  trackAffiliateClicked,
  trackArticleOpened,
  trackArticleRead,
  trackBeginCheckout,
  trackComparisonOpened,
  trackDiscovery,
  trackEvent,
  trackFilterChange,
  trackGuideViewed,
  trackIngredientViewed,
  trackLead,
  trackNewsletterStarted,
  trackNewsletterSubmitted,
  trackPageView,
  trackPartnerCtaClicked,
  trackProductSaved,
  trackProductViewed,
  trackProjectOpen,
  trackProviderOpened,
  trackProviderReferralSubmitted,
  trackRecommendationViewed,
  trackRegionChanged,
  trackRemoveFromCart,
  trackSearch,
  trackSearchResultOpen,
  trackSearchUsed,
  trackSelectProduct,
  trackShare,
  trackSignalOpen,
  trackSourceOpen,
  trackTopicOpen,
  trackTopicSelected,
  trackViewCollection,
  trackViewProduct,
  uploadMedia,
  urlMatchesParsedSite2 as urlMatchesParsedSite,
  validateApprovalBind2 as validateApprovalBind,
  validateApprovalBinding2 as validateApprovalBinding,
  validateArticleTranslationRequest2 as validateArticleTranslationRequest,
  verifyPublicArticleTranslation2 as verifyPublicArticleTranslation,
  writeCookieConsent,
  writePreferredLang,
  writePreferredMode,
  writePreferredRegion,
  writeStoredCartId
};

//# debugId=996DF4662C86409964756E2164756E21
//# sourceMappingURL=client-unified.js.map
