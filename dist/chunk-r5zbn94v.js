// src/contract.ts
var PACKAGE_NAME2 = "@hiai-gg/hiai-sdk";
var PACKAGE_VERSION2 = "1.8.2";
var schemaVersion2 = "0.1.0";
var PROJECT_MACHINE_CONTRACT_VERSION2 = schemaVersion2;
var DRAFT_CONTRACT_VERSION2 = "0.1.0-draft";
var RELEASE_GIT_TAG2 = `v${PACKAGE_VERSION2}`;
var RELEASE_GITHUB_PIN2 = `github:HiAi-gg/hiai-sdk#${RELEASE_GIT_TAG2}`;
var UNRATIFIED_RELEASE_VERSION2 = DRAFT_CONTRACT_VERSION2;
function isDraftContractVersion2(value) {
  return value === DRAFT_CONTRACT_VERSION2;
}
function classifyContractPin2(spec) {
  const trimmed = spec.trim();
  if (trimmed.startsWith("file:")) {
    const path = trimmed.slice("file:".length).replaceAll("\\", "/").replace(/\/+$/, "");
    const base = path.split("/").filter(Boolean).pop() ?? "";
    return base === "hiai-sdk" || base === "project-machine-contract" ? "dev-file" : "forbidden-float";
  }
  const gh = /^github:HiAi-gg\/(?:hiai-sdk|project-machine-contract)(?:#(.+))?$/.exec(trimmed);
  if (!gh)
    return "forbidden-float";
  const ref = gh[1];
  if (!ref)
    return "forbidden-float";
  if (ref === "main" || ref === "master" || ref === "HEAD" || ref.startsWith("heads/")) {
    return "forbidden-float";
  }
  if (/^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(ref))
    return "release-tag";
  if (/^[0-9a-f]{7,40}$/i.test(ref))
    return "immutable-sha";
  return "forbidden-float";
}
function isAllowedContractPin2(spec) {
  const kind = classifyContractPin2(spec);
  return kind === "dev-file" || kind === "release-tag" || kind === "immutable-sha";
}
var PROJECT_CAPABILITIES_PATH2 = "/api/v1/project-capabilities";
var OPERATIONS_PATH2 = "/api/v1/operations";
function operationReceiptPath2(operationId) {
  return `${OPERATIONS_PATH2}/${encodeURIComponent(operationId)}`;
}
var ADMIN_BFF_CAPABILITIES_PATH_TEMPLATE2 = "/api/platform/projects/:projectId/capabilities";
function adminBffCapabilitiesPath2(projectId) {
  return `/api/platform/projects/${encodeURIComponent(projectId)}/capabilities`;
}
var FORBIDDEN_SHARED_DISCOVER_PATH2 = "/api/capabilities";
function isOpaqueRevision2(value) {
  return typeof value === "string" && value.length > 0;
}
function rejectNumericRevision2(value) {
  return typeof value === "number";
}
var DISCOVERY_STATES2 = [
  "LIVE",
  "MOCK",
  "UNDISCOVERED",
  "OFFLINE"
];
var M1_OPERATION_IDS2 = [
  "capabilities.discover",
  "articles.list",
  "articles.get",
  "articles.create",
  "articles.update",
  "articles.publish",
  "articles.unpublish",
  "pages.list",
  "pages.get",
  "pages.update",
  "reviews.list",
  "reviews.create",
  "reviews.moderate",
  "media.get",
  "media.write"
];
var NEXT_MILESTONE_OPERATION_IDS2 = ["forms.submit"];
var ARTICLE_TRANSLATION_OPERATION_IDS2 = [
  "articles.translations.draft",
  "articles.translations.get",
  "articles.translations.publish"
];
function isM1Operation2(id) {
  return M1_OPERATION_IDS2.includes(id);
}
function isArticleTranslationOperation2(id) {
  return ARTICLE_TRANSLATION_OPERATION_IDS2.includes(id);
}
function articleTranslationRequiresApproval2(operation) {
  return operation === "articles.translations.draft" || operation === "articles.translations.publish";
}
function classifyDiscoveryState2(input) {
  if (!input.configured)
    return "UNDISCOVERED";
  if (input.fetchFailed || !input.capabilities)
    return "OFFLINE";
  if (input.capabilities.mock)
    return "MOCK";
  return "LIVE";
}
var ARTICLE_LOCALE_PATTERN = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/;
function canonicalizeArticleLocale2(value) {
  if (typeof value !== "string")
    return null;
  const canonical = value.trim().toLowerCase().replaceAll("_", "-");
  if (canonical.length > 32 || !ARTICLE_LOCALE_PATTERN.test(canonical))
    return null;
  return canonical;
}
function canonicalizeLocaleList(value) {
  if (!Array.isArray(value) || value.length === 0)
    return null;
  const out = [];
  for (const item of value) {
    const locale = canonicalizeArticleLocale2(item);
    if (!locale || out.includes(locale))
      return null;
    out.push(locale);
  }
  return out;
}
function readArticleTranslationCapability2(caps) {
  const meta = caps?.articleTranslations;
  if (!meta)
    return { ok: false, reason: "missing" };
  const sourceLocales = canonicalizeLocaleList(meta.sourceLocales);
  const targetLocales = canonicalizeLocaleList(meta.targetLocales);
  if (!sourceLocales || !targetLocales)
    return { ok: false, reason: "invalid" };
  return { ok: true, sourceLocales, targetLocales };
}
function articleTranslationResourceId2(articleId, targetLocale) {
  return `${articleId}:${targetLocale}`;
}
function parseArticleTranslationResourceId2(id) {
  const idx = id.lastIndexOf(":");
  if (idx <= 0)
    return null;
  const articleId = id.slice(0, idx);
  const rawLocale = id.slice(idx + 1);
  const targetLocale = canonicalizeArticleLocale2(rawLocale);
  if (!articleId || articleId.includes(":") || !targetLocale || rawLocale !== targetLocale)
    return null;
  return { articleId, targetLocale };
}
var SOURCE_ARTICLE_REVISION_CAS2 = "site-adapter";
function readSourceArticleRevision2(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { ok: false, code: "invalid_input", message: "sourceArticleRevision is required" };
  }
  const rec = payload;
  const primary = rec.sourceArticleRevision;
  const alias = rec.sourceRevision;
  if (rejectNumericRevision2(primary) || rejectNumericRevision2(alias)) {
    return { ok: false, code: "invalid_input", message: "sourceArticleRevision must be an opaque string" };
  }
  if (primary !== undefined && alias !== undefined && primary !== alias) {
    return {
      ok: false,
      code: "invalid_input",
      message: "sourceRevision does not match sourceArticleRevision"
    };
  }
  const chosen = primary !== undefined ? primary : alias;
  if (!isOpaqueRevision2(chosen)) {
    return { ok: false, code: "invalid_input", message: "sourceArticleRevision is required" };
  }
  return { ok: true, sourceArticleRevision: chosen };
}
function validateArticleTranslationRequest2(caps, req) {
  if (!isArticleTranslationOperation2(req.operation)) {
    return { ok: false, code: "invalid_input", message: "Not an article translation operation" };
  }
  const advertised = readArticleTranslationCapability2(caps);
  if (!advertised.ok) {
    return {
      ok: false,
      code: "unsupported",
      message: advertised.reason === "invalid" ? "Article translation locale metadata is invalid" : "Article translation locales are not advertised"
    };
  }
  if (!req.payload || typeof req.payload !== "object" || Array.isArray(req.payload)) {
    return { ok: false, code: "invalid_input", message: "Article translation payload must be an object" };
  }
  const rec = req.payload;
  const sourceLocale = canonicalizeArticleLocale2(rec.sourceLocale);
  const targetLocale = canonicalizeArticleLocale2(rec.targetLocale);
  if (!sourceLocale || rec.sourceLocale !== sourceLocale) {
    return { ok: false, code: "invalid_input", message: "sourceLocale must be a canonical locale tag" };
  }
  if (!targetLocale || rec.targetLocale !== targetLocale) {
    return { ok: false, code: "invalid_input", message: "targetLocale must be a canonical locale tag" };
  }
  if (sourceLocale === targetLocale) {
    return { ok: false, code: "invalid_input", message: "sourceLocale and targetLocale must differ" };
  }
  if (!advertised.sourceLocales.includes(sourceLocale)) {
    return { ok: false, code: "invalid_input", message: "sourceLocale is not an advertised source locale" };
  }
  if (!advertised.targetLocales.includes(targetLocale)) {
    return { ok: false, code: "invalid_input", message: "targetLocale is not an advertised target locale" };
  }
  if (req.resource.type !== "article-translation") {
    return { ok: false, code: "invalid_input", message: "resource.type must be article-translation" };
  }
  const parsed = parseArticleTranslationResourceId2(req.resource.id);
  if (!parsed || parsed.targetLocale !== targetLocale) {
    return { ok: false, code: "invalid_input", message: "resource.id must be articleId:targetLocale" };
  }
  const sourceArticle = readSourceArticleRevision2(rec);
  if (!sourceArticle.ok)
    return sourceArticle;
  if (req.operation === "articles.translations.draft") {
    const title = rec.title;
    const body = rec.body ?? rec.content;
    const hasTitle = typeof title === "string" && title.length > 0;
    const hasBody = typeof body === "string" && body.length > 0;
    if (!hasTitle && !hasBody) {
      return { ok: false, code: "invalid_input", message: "translation draft requires title or body" };
    }
  }
  return {
    ok: true,
    sourceLocale,
    targetLocale,
    articleId: parsed.articleId,
    sourceArticleRevision: sourceArticle.sourceArticleRevision
  };
}
var APPROVAL_AUTHORITIES2 = ["hiai-post", "hiai-kit"];
function isForbiddenApprovalBoolean2(value) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    return false;
  const rec = value;
  return "approved" in rec && typeof rec.approved === "boolean" && !("approvalId" in rec);
}
function isAllowedApprovalAuthority2(value) {
  return value === "hiai-post" || value === "hiai-kit";
}
function isNonEmptyString(value) {
  return typeof value === "string" && value.length > 0;
}
var REQUIRED_APPROVAL_BINDING_FIELDS2 = [
  "approvalId",
  "authority",
  "projectId",
  "environment",
  "action",
  "resourceId",
  "revision",
  "decidedAt"
];
function validateApprovalBinding2(bind) {
  if (isForbiddenApprovalBoolean2(bind)) {
    return { ok: false, missing: ["approvalId"], reason: "boolean_approved_forbidden" };
  }
  const missing = [];
  for (const field of REQUIRED_APPROVAL_BINDING_FIELDS2) {
    if (!isNonEmptyString(bind?.[field]))
      missing.push(field);
  }
  if (missing.length > 0)
    return { ok: false, missing };
  if (rejectNumericRevision2(bind?.revision)) {
    return { ok: false, missing: ["revision"], reason: "revision_must_be_opaque_string" };
  }
  if (!isAllowedApprovalAuthority2(bind?.authority)) {
    return { ok: false, missing: ["authority"], reason: "authority_must_be_kit_or_post" };
  }
  return { ok: true, bind };
}
var validateApprovalBind2 = validateApprovalBinding2;
function resourceKey2(resource) {
  return `${resource.type}:${resource.id}`;
}
function resourceMatchesBinding2(resource, resourceId) {
  return resource.id === resourceId || resourceKey2(resource) === resourceId;
}
var M2M_AUTHORIZATION_HEADER2 = "Authorization";
var M2M_AUTHORIZATION_SCHEME2 = "Bearer";
var MACHINE_SCOPES2 = [
  "project:read",
  "draft:write",
  "publish",
  "moderate",
  "media:write"
];
var CREDENTIAL_DISPLAY_STATES2 = [
  "configured",
  "missing",
  "healthy",
  "invalid",
  "expired",
  "rotation_required"
];
function parseServiceCredentialAuthorization2(header) {
  if (!header)
    return { ok: false, code: "unauthorized" };
  const match = /^Bearer\s+(\S+)/i.exec(header.trim());
  if (!match?.[1])
    return { ok: false, code: "unauthorized" };
  return { ok: true, credential: match[1] };
}
function bearerAuthorizationHeader2(credential) {
  return `${M2M_AUTHORIZATION_SCHEME2} ${credential}`;
}
function redactCredential2(value) {
  if (value.length <= 8)
    return "[redacted]";
  return `${value.slice(0, 2)}…[redacted]`;
}
function scopeAllows2(granted, needed) {
  return granted.includes(needed);
}
function requiredScopeForOperation2(operation) {
  if (operation === "capabilities.discover")
    return "project:read";
  if (operation.endsWith(".list") || operation.endsWith(".get"))
    return "project:read";
  if (operation === "articles.publish" || operation === "articles.unpublish" || operation === "articles.translations.publish") {
    return "publish";
  }
  if (operation === "reviews.moderate")
    return "moderate";
  if (operation === "media.write")
    return "media:write";
  if (operation === "articles.create" || operation === "articles.update" || operation === "pages.update" || operation === "articles.translations.draft") {
    return "draft:write";
  }
  if (operation === "media.get")
    return "project:read";
  return "project:read";
}
var OPERATION_STATUSES2 = [
  "accepted",
  "processing",
  "succeeded",
  "failed",
  "conflict"
];
var TERMINAL_OPERATION_STATUSES2 = [
  "succeeded",
  "failed",
  "conflict"
];
var NON_TERMINAL_OPERATION_STATUSES2 = [
  "accepted",
  "processing"
];
var TERMINAL_RECEIPT_STATUSES2 = TERMINAL_OPERATION_STATUSES2;
var CLIENT_POLL_TIMEOUT_MESSAGE2 = "operation state unknown / verification required";
function isRejected2(value) {
  return "http" in value && typeof value.http === "number";
}
function isTerminalReceipt2(status) {
  return TERMINAL_OPERATION_STATUSES2.includes(status);
}
function isOperationStatus2(value) {
  return typeof value === "string" && OPERATION_STATUSES2.includes(value);
}
function isProjectCapabilities2(value) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    return false;
  const v = value;
  if (typeof v.projectId !== "string" || !v.projectId.trim())
    return false;
  if (typeof v.contractVersion !== "string" || !v.contractVersion)
    return false;
  if (!["dev", "preview", "production"].includes(String(v.environment)))
    return false;
  if (!["up", "down", "degraded", "unknown"].includes(String(v.availability)))
    return false;
  if (!Array.isArray(v.operations) || !v.operations.every((op) => {
    if (!op || typeof op !== "object" || Array.isArray(op))
      return false;
    const d = op;
    return typeof d.id === "string" && d.id.length > 0 && typeof d.implemented === "boolean" && (d.requiresApproval === undefined || typeof d.requiresApproval === "boolean");
  }))
    return false;
  if (v.languages !== undefined && (!Array.isArray(v.languages) || !v.languages.every((x) => typeof x === "string")))
    return false;
  if (v.articleTranslations !== undefined) {
    const translations = v.articleTranslations;
    if (!translations || typeof translations !== "object" || Array.isArray(translations))
      return false;
    const t = translations;
    if (!Array.isArray(t.sourceLocales) || !t.sourceLocales.every((x) => typeof x === "string"))
      return false;
    if (!Array.isArray(t.targetLocales) || !t.targetLocales.every((x) => typeof x === "string"))
      return false;
  }
  if (v.publicUrl !== undefined && typeof v.publicUrl !== "string")
    return false;
  if (v.mock !== undefined && typeof v.mock !== "boolean")
    return false;
  return true;
}
function isOperationReceipt2(value) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    return false;
  const v = value;
  if (typeof v.operationId !== "string" || !v.operationId || !isOperationStatus2(v.status))
    return false;
  if (typeof v.idempotencyKey !== "string" || !v.idempotencyKey || typeof v.acceptedAt !== "string" || !v.acceptedAt)
    return false;
  if (v.waitHintSec !== undefined && (typeof v.waitHintSec !== "number" || !Number.isFinite(v.waitHintSec)))
    return false;
  if (v.completedAt !== undefined && typeof v.completedAt !== "string")
    return false;
  if (v.error !== undefined) {
    const e = v.error;
    if (!e || typeof e !== "object" || Array.isArray(e))
      return false;
    const error = e;
    if (typeof error.code !== "string" || typeof error.message !== "string")
      return false;
  }
  return true;
}
var TRACE_ONLY_PAYLOAD_KEYS2 = ["taskId", "jobId", "correlationId", "traceId"];
function stripTraceMetadata2(payload) {
  if (payload === undefined)
    return {};
  if (!payload || typeof payload !== "object" || Array.isArray(payload))
    return payload;
  const out = {};
  for (const [key, value] of Object.entries(payload)) {
    if (TRACE_ONLY_PAYLOAD_KEYS2.includes(key))
      continue;
    out[key] = value;
  }
  return out;
}
function stableStringify2(value) {
  if (value === null || typeof value !== "object")
    return JSON.stringify(value);
  if (Array.isArray(value))
    return `[${value.map(stableStringify2).join(",")}]`;
  const rec = value;
  const keys = Object.keys(rec).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${stableStringify2(rec[key])}`).join(",")}}`;
}
function canonicalPayload2(payload) {
  return stableStringify2(stripTraceMetadata2(payload));
}
function payloadConflict2(a, b) {
  return canonicalPayload2(a) !== canonicalPayload2(b);
}
function operationFingerprint2(req) {
  return stableStringify2({
    operation: req.operation,
    action: req.action,
    resource: req.resource,
    environment: req.environment,
    payload: stripTraceMetadata2(req.payload)
  });
}
var DEFAULT_APPROVAL_MAX_AGE_MS2 = 24 * 60 * 60 * 1000;
var APPROVAL_CLOCK_SKEW_MS2 = 60000;
function approvalFreshness2(bind, opts) {
  const now = opts?.now ?? Date.now();
  const maxAgeMs = opts?.maxAgeMs ?? DEFAULT_APPROVAL_MAX_AGE_MS2;
  const clockSkewMs = opts?.clockSkewMs ?? APPROVAL_CLOCK_SKEW_MS2;
  const decided = Date.parse(bind.decidedAt);
  if (!Number.isFinite(decided))
    return { ok: false, reason: "decidedAt_invalid" };
  if (decided - now > clockSkewMs)
    return { ok: false, reason: "decidedAt_invalid" };
  if (now - decided > maxAgeMs)
    return { ok: false, reason: "approval_expired" };
  return { ok: true };
}
var DEFAULT_PUBLIC_VERIFY_HOSTS2 = [
  "127.0.0.1",
  "localhost"
];
var DEFAULT_PUBLIC_VERIFY_POLICY2 = {
  allowHosts: DEFAULT_PUBLIC_VERIFY_HOSTS2,
  timeoutMs: 3000,
  maxBytes: 256000
};
var DEFAULT_ARTICLE_HTML_PATH2 = "/articles";
var DNS_HOST = /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/;
function bareHostname(url) {
  let host = url.hostname.toLowerCase();
  if (host.startsWith("[") && host.endsWith("]"))
    host = host.slice(1, -1);
  return host.replace(/\.+$/, "");
}
function isIpv4(host) {
  const parts = host.split(".");
  if (parts.length !== 4)
    return false;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part))
      return false;
    if (Number(part) > 255)
      return false;
  }
  return true;
}
function isSpecialUseHost(host) {
  const name = host.toLowerCase().replace(/\.+$/, "");
  if (name === "localhost" || name.endsWith(".localhost"))
    return true;
  if (isIpv4(name)) {
    const [a, b] = name.split(".").map(Number);
    if (a === 0 || a === 127 || a === 255)
      return true;
    if (a === 169 && b === 254)
      return true;
    if (a !== undefined && a >= 224)
      return true;
    return false;
  }
  if (!name.includes(":"))
    return false;
  if (name === "::" || name === "::1" || name.startsWith("::ffff:"))
    return true;
  if (name.startsWith("fe80:") || name.startsWith("fc") || name.startsWith("fd") || name.startsWith("ff"))
    return true;
  return false;
}
function isAcceptableCanonicalHost(host) {
  if (!host || host.includes("*") || host.includes("/") || host.includes("@") || host.includes(" "))
    return false;
  if (isIpv4(host))
    return true;
  if (host.includes(":"))
    return /^[0-9a-f:]+$/.test(host);
  return DNS_HOST.test(host);
}
function onceDecoded(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
function hasDotSegment(value) {
  const candidates = [value, onceDecoded(value)];
  for (const candidate of candidates) {
    if (candidate.includes("\\") || candidate.includes("\x00"))
      return true;
    if (/%2e%2e/i.test(candidate) || /%2f/i.test(candidate) || /%5c/i.test(candidate))
      return true;
    const segments = candidate.split(/[/?#\\]/);
    if (segments.some((segment) => segment === "." || segment === ".."))
      return true;
  }
  return false;
}
function formatHttpUrl(url) {
  const host = bareHostname(url);
  const port = url.port ? `:${url.port}` : "";
  const hostText = host.includes(":") ? `[${host}]` : host;
  return `${url.protocol}//${hostText}${port}${url.pathname}${url.search}`;
}
function directoryBase(base) {
  const copy = new URL(base.href);
  const path = copy.pathname.replace(/\/+$/, "");
  copy.pathname = path === "" ? "/" : `${path}/`;
  copy.search = "";
  copy.hash = "";
  return copy;
}
function parseExtraHost(token, protocol, port) {
  const raw = token.trim().toLowerCase();
  if (!raw || raw.includes("*") || raw.includes("/") || raw.includes("@") || /\s/.test(raw) || raw.includes("\\")) {
    return null;
  }
  if (raw.includes("://")) {
    let url;
    try {
      url = new URL(raw);
    } catch {
      return null;
    }
    if (url.username || url.password || url.search || url.hash)
      return null;
    if (url.protocol !== protocol || url.port !== port)
      return null;
    if (url.pathname.replace(/\/+$/, "") !== "")
      return null;
    return bareHostname(url);
  }
  if (raw.includes(":"))
    return null;
  const host = raw.replace(/\.+$/, "");
  if (!host || host.startsWith(".") || host.includes(".."))
    return null;
  return host;
}
var ARTICLE_HTML_SEGMENT = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
function normalizeArticleHtmlPath2(value) {
  if (value === undefined)
    return DEFAULT_ARTICLE_HTML_PATH2;
  if (typeof value !== "string")
    return null;
  if (value.length < 2 || value.length > 128)
    return null;
  if (value !== value.trim())
    return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.endsWith("/"))
    return null;
  if (value.includes("//") || value.includes("\\") || value.includes("?") || value.includes("#"))
    return null;
  if (value.includes("%") || value.includes(":") || value.includes("@"))
    return null;
  if (/[\u0000-\u0020\u007F]/.test(value))
    return null;
  const segments = value.slice(1).split("/");
  if (segments.length === 0 || segments.length > 8)
    return null;
  for (const segment of segments) {
    if (segment === "." || segment === ".." || !ARTICLE_HTML_SEGMENT.test(segment))
      return null;
  }
  return value;
}
function parsePublicVerifySitePolicy2(site) {
  const raw = site.canonicalOrigin?.trim() ?? "";
  if (!raw || /[\u0000-\u001F\u007F\\]/.test(raw) || raw.includes("#"))
    return null;
  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:")
    return null;
  if (url.username || url.password || url.search || url.hash)
    return null;
  const hostname = bareHostname(url);
  if (!isAcceptableCanonicalHost(hostname))
    return null;
  if (hasDotSegment(url.pathname))
    return null;
  const basePath = url.pathname.replace(/\/+$/, "");
  const hosts = [hostname];
  for (const token of site.allowHosts ?? []) {
    const extra = parseExtraHost(token, url.protocol, url.port);
    if (!extra || !DNS_HOST.test(extra))
      return null;
    if (isSpecialUseHost(extra) || isIpv4(extra))
      return null;
    if (extra === hostname || hosts.includes(extra))
      continue;
    hosts.push(extra);
  }
  const articleHtmlPath = normalizeArticleHtmlPath2(site.articleHtmlPath);
  if (!articleHtmlPath)
    return null;
  const protocol = url.protocol === "https:" ? "https:" : "http:";
  return { protocol, hostname, port: url.port, basePath, hosts, articleHtmlPath };
}
function urlMatchesParsedSite2(url, site) {
  if (url.protocol !== site.protocol || url.port !== site.port)
    return false;
  if (url.username || url.password || url.hash)
    return false;
  const host = bareHostname(url);
  if (!site.hosts.includes(host))
    return false;
  if (isSpecialUseHost(host) && host !== site.hostname)
    return false;
  if (hasDotSegment(url.pathname))
    return false;
  if (site.basePath === "")
    return url.pathname.startsWith("/");
  return url.pathname === site.basePath || url.pathname.startsWith(`${site.basePath}/`);
}
function sameSiteRoot(a, b) {
  return a.protocol === b.protocol && a.hostname === b.hostname && a.port === b.port && a.basePath === b.basePath;
}
function resolvePublicVerifyUrl2(publicUrl, publicBaseUrl) {
  const trimmed = publicUrl.trim();
  if (!trimmed || /[\u0000-\u001F\u007F\\]/.test(trimmed) || trimmed.includes("#"))
    return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    let abs;
    try {
      abs = new URL(trimmed);
    } catch {
      return null;
    }
    if (abs.protocol !== "http:" && abs.protocol !== "https:")
      return null;
    if (abs.username || abs.password)
      return abs.toString();
    if (hasDotSegment(abs.pathname))
      return null;
    return formatHttpUrl(abs);
  }
  if (trimmed.startsWith("//") || !publicBaseUrl)
    return null;
  let base;
  try {
    base = new URL(publicBaseUrl);
  } catch {
    return null;
  }
  if (base.protocol !== "http:" && base.protocol !== "https:")
    return null;
  if (/[\u0000-\u001F\u007F\\]/.test(publicBaseUrl))
    return null;
  const relative = trimmed.replace(/^\/+/, "");
  if (!relative || relative.startsWith("/") || hasDotSegment(relative) || hasDotSegment(trimmed))
    return null;
  const dir = directoryBase(base);
  let resolved;
  try {
    resolved = new URL(relative, dir);
  } catch {
    return null;
  }
  if (base.username || base.password || resolved.username || resolved.password)
    return resolved.toString();
  if (resolved.protocol !== dir.protocol || resolved.port !== dir.port)
    return null;
  if (bareHostname(resolved) !== bareHostname(dir))
    return null;
  if (!resolved.pathname.startsWith(dir.pathname) || hasDotSegment(resolved.pathname))
    return null;
  return formatHttpUrl(resolved);
}
function isAllowedPublicVerifyUrl2(raw, allowHosts = DEFAULT_PUBLIC_VERIFY_HOSTS2) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:")
    return false;
  if (url.username || url.password)
    return false;
  const host = bareHostname(url);
  return allowHosts.some((allowed) => {
    const name = allowed.toLowerCase();
    return host === name || host.endsWith(`.${name}`);
  });
}
function classifyDisallowedPublicRedirect2(location, requestUrl, trust) {
  let target;
  try {
    target = new URL(location, requestUrl);
  } catch {
    return "external";
  }
  if (target.protocol !== "http:" && target.protocol !== "https:")
    return "external";
  const host = bareHostname(target);
  if (isSpecialUseHost(host))
    return "loopback";
  if (target.username || target.password)
    return "external";
  if (trust?.site) {
    const parsed = parsePublicVerifySitePolicy2(trust.site);
    if (!parsed || !urlMatchesParsedSite2(target, parsed))
      return "external";
    return null;
  }
  if (!isAllowedPublicVerifyUrl2(target.toString(), trust?.allowHosts ?? DEFAULT_PUBLIC_VERIFY_HOSTS2)) {
    return "external";
  }
  return null;
}
var PUBLIC_TRANSLATION_FORBIDDEN_KEYS2 = [
  "authorization",
  "cookie",
  "password",
  "secret",
  "token",
  "proof",
  "credential",
  "apikey",
  "api_key",
  "approval"
];
function assessPublicArticleTranslation2(input) {
  if (!input.json || typeof input.json !== "object" || Array.isArray(input.json)) {
    return { ok: false, reason: "not_an_object" };
  }
  const rec = input.json;
  for (const key of Object.keys(rec)) {
    if (PUBLIC_TRANSLATION_FORBIDDEN_KEYS2.includes(key.toLowerCase())) {
      return { ok: false, reason: "credential_in_public_body" };
    }
  }
  if (rec.status !== "published")
    return { ok: false, reason: "not_published" };
  const locale = canonicalizeArticleLocale2(rec.locale ?? rec.lang);
  if (!locale)
    return { ok: false, reason: "public_locale_missing" };
  const target = canonicalizeArticleLocale2(input.targetLocale);
  const source = input.sourceLocale === undefined ? null : canonicalizeArticleLocale2(input.sourceLocale);
  if (source && locale === source && source !== target) {
    return { ok: false, reason: "public_source_locale_leak" };
  }
  if (!target || locale !== target)
    return { ok: false, reason: "public_locale_mismatch" };
  const id = typeof rec.id === "string" ? rec.id : typeof rec.articleId === "string" ? rec.articleId : "";
  if (id !== input.articleId)
    return { ok: false, reason: "public_resource_mismatch" };
  if (typeof rec.revision !== "string" || rec.revision !== input.revision) {
    return { ok: false, reason: "public_revision_mismatch" };
  }
  const publishedSource = readSourceArticleRevision2(rec);
  if (!publishedSource.ok)
    return { ok: false, reason: "public_source_revision_missing" };
  if (input.sourceArticleRevision !== undefined && publishedSource.sourceArticleRevision !== input.sourceArticleRevision) {
    return { ok: false, reason: "public_source_revision_mismatch" };
  }
  if (input.site && input.canonicalOrigin !== undefined && input.canonicalOrigin !== input.site.canonicalOrigin) {
    return { ok: false, reason: "public_canonical_mismatch" };
  }
  if (input.site && input.articleHtmlPath !== undefined && input.articleHtmlPath !== input.site.articleHtmlPath) {
    return { ok: false, reason: "public_canonical_mismatch" };
  }
  const trustedOrigin = input.site?.canonicalOrigin ?? input.canonicalOrigin;
  if (trustedOrigin !== undefined) {
    const trustedHtmlPath = input.site ? input.site.articleHtmlPath : input.articleHtmlPath;
    const expected = expectedPublicTranslationCanonical2({
      canonicalOrigin: trustedOrigin,
      articleId: input.articleId,
      targetLocale: target,
      articleHtmlPath: trustedHtmlPath,
      site: input.site
    });
    const actual = rec.canonical;
    if (typeof actual !== "string" || actual.trim() === "") {
      return { ok: false, reason: "public_canonical_missing" };
    }
    if (!expected || !samePublicCanonical(actual, expected, target)) {
      return { ok: false, reason: "public_canonical_mismatch" };
    }
  }
  return {
    ok: true,
    locale,
    revision: rec.revision,
    articleId: id,
    sourceArticleRevision: publishedSource.sourceArticleRevision
  };
}
function projectPublicArticleTranslation2(input) {
  if (input.status !== "published" || !input.publicUrl)
    return null;
  const target = canonicalizeArticleLocale2(input.targetLocale);
  if (!target || target !== input.targetLocale)
    return null;
  if (!isOpaqueRevision2(input.sourceArticleRevision) || rejectNumericRevision2(input.sourceArticleRevision))
    return null;
  return {
    id: input.articleId,
    locale: target,
    revision: input.revision,
    sourceArticleRevision: input.sourceArticleRevision,
    sourceRevision: input.sourceArticleRevision,
    title: input.title,
    content: input.body,
    status: "published",
    url: input.publicUrl
  };
}
function publicArticleTranslationPath2(articleId, targetLocale) {
  return `${DEFAULT_ARTICLE_HTML_PATH2}/${encodeURIComponent(articleId)}?lang=${encodeURIComponent(targetLocale)}`;
}
function translationHtmlCanonicalPath(articleHtmlPath, articleId, targetLocale) {
  const proof = publicArticleTranslationPath2(articleId, targetLocale);
  return `${articleHtmlPath}${proof.slice(DEFAULT_ARTICLE_HTML_PATH2.length)}`;
}
function expectedPublicTranslationCanonical2(input) {
  if (!input.articleId || /[\u0000-\u001F\u007F\\/]/.test(input.articleId) || input.articleId.includes("..")) {
    return null;
  }
  if (canonicalizeArticleLocale2(input.targetLocale) !== input.targetLocale)
    return null;
  if (input.site && input.site.canonicalOrigin !== input.canonicalOrigin)
    return null;
  if (input.site && input.articleHtmlPath !== undefined && input.articleHtmlPath !== input.site.articleHtmlPath) {
    return null;
  }
  const articleHtmlPath = normalizeArticleHtmlPath2(input.site ? input.site.articleHtmlPath : input.articleHtmlPath);
  if (!articleHtmlPath)
    return null;
  if (!parsePublicVerifySitePolicy2({ canonicalOrigin: input.canonicalOrigin, articleHtmlPath }))
    return null;
  return resolvePublicVerifyUrl2(translationHtmlCanonicalPath(articleHtmlPath, input.articleId, input.targetLocale), input.canonicalOrigin);
}
function rawHttpPath(value) {
  const match = /^[a-z][a-z0-9+.-]*:\/\/[^/?#]+(\/[^?#]*)?(?:\?[^#]*)?$/i.exec(value);
  if (!match)
    return null;
  const path = match[1] ?? "/";
  if (!path.startsWith("/") || path.includes("//"))
    return null;
  return path;
}
function samePublicCanonical(actual, expected, targetLocale) {
  if (actual !== actual.trim() || /[\u0000-\u001F\u007F\\]/.test(actual) || actual.includes("#"))
    return false;
  const actualPath = rawHttpPath(actual);
  const expectedPath = rawHttpPath(expected);
  if (!actualPath || !expectedPath || actualPath !== expectedPath)
    return false;
  if (hasDotSegment(actualPath) || hasDotSegment(expectedPath))
    return false;
  let left;
  let right;
  try {
    left = new URL(actual);
    right = new URL(expected);
  } catch {
    return false;
  }
  if (left.username || left.password || left.hash)
    return false;
  if (left.protocol !== right.protocol || left.port !== right.port)
    return false;
  if (bareHostname(left) !== bareHostname(right) || left.pathname !== right.pathname)
    return false;
  if (left.pathname !== actualPath || right.pathname !== expectedPath)
    return false;
  const keys = [...left.searchParams.keys()];
  return keys.length === 1 && keys[0] === "lang" && left.searchParams.get("lang") === targetLocale;
}
function resolvePublicTranslationVerifyUrl2(input) {
  if (canonicalizeArticleLocale2(input.targetLocale) !== input.targetLocale) {
    return { ok: false, reason: "locale_invalid" };
  }
  const parsedSite = input.site ? parsePublicVerifySitePolicy2(input.site) : null;
  if (input.site && !parsedSite)
    return { ok: false, reason: "site_policy_invalid" };
  if (parsedSite && input.publicBaseUrl) {
    const parsedBase = parsePublicVerifySitePolicy2({ canonicalOrigin: input.publicBaseUrl });
    if (!parsedBase || !sameSiteRoot(parsedBase, parsedSite))
      return { ok: false, reason: "site_policy_invalid" };
  }
  const base = input.publicBaseUrl ?? input.site?.canonicalOrigin;
  const url = base ? resolvePublicVerifyUrl2(publicArticleTranslationPath2(input.articleId, input.targetLocale), base) : null;
  if (!url)
    return { ok: false, reason: "unresolvable" };
  if (parsedSite) {
    let target;
    try {
      target = new URL(url);
    } catch {
      return { ok: false, reason: "host_not_allowlisted" };
    }
    if (!urlMatchesParsedSite2(target, parsedSite))
      return { ok: false, reason: "host_not_allowlisted" };
  } else if (!isAllowedPublicVerifyUrl2(url, input.allowHosts ?? DEFAULT_PUBLIC_VERIFY_HOSTS2)) {
    return { ok: false, reason: "host_not_allowlisted" };
  }
  return { ok: true, url };
}
function approvalMatchesRequest2(req) {
  const validated = validateApprovalBinding2(req.approval);
  if (!validated.ok)
    return false;
  const bind = validated.bind;
  return bind.projectId === req.projectId && bind.environment === req.environment && resourceMatchesBinding2(req.resource, bind.resourceId) && bind.revision === req.revision && bind.action === req.action;
}
function decideIdempotency2(stored, incomingPayload) {
  if (!stored)
    return { kind: "execute" };
  if (payloadConflict2(stored.payload, incomingPayload)) {
    const receipt = {
      operationId: stored.receipt.operationId,
      status: "conflict",
      idempotencyKey: stored.receipt.idempotencyKey,
      acceptedAt: stored.receipt.acceptedAt,
      completedAt: new Date().toISOString(),
      error: {
        code: "conflict",
        message: "Same idempotency key with a different payload"
      }
    };
    return { kind: "conflict", receipt };
  }
  return { kind: "replay", receipt: stored.receipt };
}
function errorCodeFor2(kind) {
  switch (kind) {
    case "capability":
      return "unsupported";
    case "policy":
      return "forbidden";
    case "availability":
      return "unavailable";
  }
}
function classifyOperationError2(lookup, opts) {
  if (lookup.availability === "down")
    return "unavailable";
  if (!lookup.implemented)
    return "unsupported";
  if (opts?.subjectAllowed === false)
    return "forbidden";
  return null;
}

class OperationStatusLedger2 {
  byId = new Map;
  byIdempotency = new Map;
  statusByOperationId(operationId) {
    return this.byId.get(operationId);
  }
  put(receipt, payload) {
    this.byId.set(receipt.operationId, receipt);
    this.byIdempotency.set(receipt.idempotencyKey, { payload, receipt });
  }
  decide(idempotencyKey, incomingPayload) {
    return decideIdempotency2(this.byIdempotency.get(idempotencyKey), incomingPayload);
  }
  accept(req, operationId, acceptedAt) {
    const decision = this.decide(req.idempotencyKey, req.payload);
    if (decision.kind === "replay" || decision.kind === "conflict")
      return decision.receipt;
    const receipt = {
      operationId,
      status: "accepted",
      idempotencyKey: req.idempotencyKey,
      acceptedAt,
      waitHintSec: 30
    };
    this.put(receipt, req.payload);
    return receipt;
  }
}
var REQUIRED_CAPABILITIES_FIELDS2 = [
  "projectId",
  "contractVersion",
  "environment",
  "availability",
  "operations"
];
var REQUIRED_OPERATION_REQUEST_FIELDS2 = [
  "operation",
  "projectId",
  "environment",
  "resource",
  "revision",
  "action",
  "payload",
  "idempotencyKey"
];
var REQUIRED_RECEIPT_FIELDS2 = ["operationId", "status", "idempotencyKey", "acceptedAt"];
var REQUIRED_APPROVAL_BIND_FIELDS2 = REQUIRED_APPROVAL_BINDING_FIELDS2;
var T4_ADMIN_ROLE2 = {
  consumer: true,
  operatorUi: true,
  permissionSourceOfTruth: false,
  approvalSourceOfTruth: false,
  capabilitySourceOfTruth: false,
  identityProvider: false,
  bearerSourceOfTruth: false
};
var INTEGRATION_CATEGORIES2 = ["source_connector", "project_machine_api", "runner"];

export { PACKAGE_NAME2, PACKAGE_VERSION2, schemaVersion2, PROJECT_MACHINE_CONTRACT_VERSION2, DRAFT_CONTRACT_VERSION2, RELEASE_GIT_TAG2, RELEASE_GITHUB_PIN2, UNRATIFIED_RELEASE_VERSION2, isDraftContractVersion2, classifyContractPin2, isAllowedContractPin2, PROJECT_CAPABILITIES_PATH2, OPERATIONS_PATH2, operationReceiptPath2, ADMIN_BFF_CAPABILITIES_PATH_TEMPLATE2, adminBffCapabilitiesPath2, FORBIDDEN_SHARED_DISCOVER_PATH2, isOpaqueRevision2, rejectNumericRevision2, DISCOVERY_STATES2, M1_OPERATION_IDS2, NEXT_MILESTONE_OPERATION_IDS2, ARTICLE_TRANSLATION_OPERATION_IDS2, isM1Operation2, isArticleTranslationOperation2, articleTranslationRequiresApproval2, classifyDiscoveryState2, canonicalizeArticleLocale2, readArticleTranslationCapability2, articleTranslationResourceId2, parseArticleTranslationResourceId2, SOURCE_ARTICLE_REVISION_CAS2, readSourceArticleRevision2, validateArticleTranslationRequest2, APPROVAL_AUTHORITIES2, isForbiddenApprovalBoolean2, isAllowedApprovalAuthority2, REQUIRED_APPROVAL_BINDING_FIELDS2, validateApprovalBinding2, validateApprovalBind2, resourceKey2, resourceMatchesBinding2, M2M_AUTHORIZATION_HEADER2, M2M_AUTHORIZATION_SCHEME2, MACHINE_SCOPES2, CREDENTIAL_DISPLAY_STATES2, parseServiceCredentialAuthorization2, bearerAuthorizationHeader2, redactCredential2, scopeAllows2, requiredScopeForOperation2, OPERATION_STATUSES2, TERMINAL_OPERATION_STATUSES2, NON_TERMINAL_OPERATION_STATUSES2, TERMINAL_RECEIPT_STATUSES2, CLIENT_POLL_TIMEOUT_MESSAGE2, isRejected2, isTerminalReceipt2, isOperationStatus2, isProjectCapabilities2, isOperationReceipt2, TRACE_ONLY_PAYLOAD_KEYS2, stripTraceMetadata2, stableStringify2, canonicalPayload2, payloadConflict2, operationFingerprint2, DEFAULT_APPROVAL_MAX_AGE_MS2, APPROVAL_CLOCK_SKEW_MS2, approvalFreshness2, DEFAULT_PUBLIC_VERIFY_HOSTS2, DEFAULT_PUBLIC_VERIFY_POLICY2, DEFAULT_ARTICLE_HTML_PATH2, normalizeArticleHtmlPath2, parsePublicVerifySitePolicy2, urlMatchesParsedSite2, resolvePublicVerifyUrl2, isAllowedPublicVerifyUrl2, classifyDisallowedPublicRedirect2, PUBLIC_TRANSLATION_FORBIDDEN_KEYS2, assessPublicArticleTranslation2, projectPublicArticleTranslation2, publicArticleTranslationPath2, expectedPublicTranslationCanonical2, resolvePublicTranslationVerifyUrl2, approvalMatchesRequest2, decideIdempotency2, errorCodeFor2, classifyOperationError2, OperationStatusLedger2, REQUIRED_CAPABILITIES_FIELDS2, REQUIRED_OPERATION_REQUEST_FIELDS2, REQUIRED_RECEIPT_FIELDS2, REQUIRED_APPROVAL_BIND_FIELDS2, T4_ADMIN_ROLE2, INTEGRATION_CATEGORIES2 };

//# debugId=F88FBF80A8596BED64756E2164756E21
//# sourceMappingURL=chunk-r5zbn94v.js.map
