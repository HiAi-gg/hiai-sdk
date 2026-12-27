import"./chunk-ff5vej9k.js";
import {
  RecognizedRoles2,
  JwtRoleSchema2,
  JwtPayloadSchema2,
  isRecognizedRole2,
  isNumericJwtSub2
} from "./chunk-4cab1kbc.js";
import {
  SdkError2,
  mapHttpStatusToErrorCode2,
  SiteBindingSchema2,
  CreateBindingRequestSchema2,
  BindingLifecycleRequestSchema2
} from "./chunk-hdz2rgvg.js";
import {
  parseStorefrontMarket2,
  StorefrontCatalogSnapshotSchema2,
  AdminRequestReceiptSchema2,
  OfferRedirectRequestSchema2,
  OfferRedirectResponseSchema2,
  TOUR_EVENT_ID_REGEX2
} from "./chunk-gq3383vc.js";
import {
  createHttpClient2
} from "./chunk-5em1jsrx.js";
import {
  FIXTURE_APPROVAL_PROOF_SECRET2,
  APPROVAL_PROOF_PREFIX2,
  approvalDecisionCanon2,
  signApprovalBinding2,
  APPROVAL_TRUST_MODE_ENV2,
  approvalTrustMode2,
  approvalProofSecretsFromEnv2,
  verifyApprovalProof2,
  isAuthenticApproval2,
  InMemoryOperationStore2
} from "./chunk-3zaz2fbf.js";
// src/site-server/storage.ts
import { Readable } from "node:stream";
import {
  CreateBucketCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  PutBucketPolicyCommand,
  PutObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  S3Client
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

class StorageService {
  _client;
  bucket;
  bucketVerified = false;
  constructor(config) {
    const endpoint = config.endpoint || config.endPoint;
    const port = typeof config.port === "number" ? config.port : undefined;
    const protocol = config.useSSL ? "https" : "http";
    const bucketEndpoint = port ? `${protocol}://${endpoint}:${port}` : `${protocol}://${endpoint}`;
    const ClientCtor = S3Client;
    this._client = new ClientCtor({
      region: config.region || "us-east-1",
      forcePathStyle: config.forcePathStyle ?? true,
      endpoint: bucketEndpoint,
      credentials: {
        accessKeyId: config.accessKey,
        secretAccessKey: config.secretKey
      }
    });
    this.bucket = config.bucket;
  }
  get client() {
    return this._client;
  }
  async ensureBucket() {
    if (this.bucketVerified)
      return;
    const exists = await this.bucketExists();
    if (!exists) {
      await this.makeBucket();
    }
    this.bucketVerified = true;
  }
  async bucketExists() {
    try {
      await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }));
      return true;
    } catch (error) {
      const anyError = error;
      if (anyError.name === "NotFound" || anyError.name === "NoSuchBucket") {
        return false;
      }
      if (anyError.$metadata?.httpStatusCode === 404)
        return false;
      throw error;
    }
  }
  async makeBucket() {
    await this.client.send(new CreateBucketCommand({ Bucket: this.bucket }));
  }
  async setBucketPolicy(policy) {
    await this.client.send(new PutBucketPolicyCommand({
      Bucket: this.bucket,
      Policy: policy
    }));
  }
  async upload(filename, buffer, metaData) {
    await this.ensureBucket();
    const normalizedMetadata = normalizeMetadata(metaData);
    const contentType = normalizedMetadata["content-type"];
    delete normalizedMetadata["content-type"];
    await this.client.send(new PutObjectCommand({
      Bucket: this.bucket,
      Key: filename,
      Body: buffer,
      Metadata: normalizedMetadata,
      ContentType: contentType
    }));
  }
  async download(filename) {
    const result = await this.client.send(new GetObjectCommand({
      Bucket: this.bucket,
      Key: filename
    }));
    const body = result.Body;
    if (!body)
      throw new Error(`No body returned for object ${filename}`);
    if (isReadable(body))
      return body;
    return Readable.from(body);
  }
  async getPresignedUrl(filename, expiry = 15 * 60) {
    const typedGetPresignedUrl = getSignedUrl;
    return typedGetPresignedUrl(this.client, new GetObjectCommand({ Bucket: this.bucket, Key: filename }), { expiresIn: Math.max(1, Math.min(expiry, 15 * 60)) });
  }
  async listObjects(prefix, options = {}) {
    const result = await this.client.send(new ListObjectsV2Command({
      Bucket: this.bucket,
      Prefix: prefix,
      MaxKeys: options.limit,
      ContinuationToken: options.cursor
    }));
    const objects = (result.Contents ?? []).filter((object) => typeof object.Key === "string").map((object) => ({ key: object.Key, size: object.Size ?? 0 }));
    return {
      objects,
      ...result.NextContinuationToken ? { cursor: result.NextContinuationToken } : {}
    };
  }
  async statObject(filename) {
    const result = await this.client.send(new HeadObjectCommand({
      Bucket: this.bucket,
      Key: filename
    }));
    const metaData = {};
    if (result.Metadata) {
      for (const [key, value] of Object.entries(result.Metadata)) {
        if (typeof value === "string") {
          metaData[key.toLowerCase()] = value;
        }
      }
    }
    if (result.ContentType) {
      metaData["content-type"] = result.ContentType;
    }
    return { metaData };
  }
  async removeObject(filename) {
    await this.client.send(new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: filename
    }));
  }
}
function normalizeMetadata(metaData) {
  if (!metaData)
    return {};
  const out = {};
  for (const [key, value] of Object.entries(metaData)) {
    out[key.toLowerCase()] = value;
  }
  return out;
}
function isReadable(stream) {
  return typeof stream === "object" && stream !== null && stream.pipe !== undefined;
}
function storageConfigFromEnv(env = process.env) {
  const rawEndpoint = env.S3_ENDPOINT || "http://127.0.0.1:18333";
  let endpoint = rawEndpoint;
  let useSSL = rawEndpoint.startsWith("https://");
  let port;
  try {
    const u = new URL(rawEndpoint.includes("://") ? rawEndpoint : `http://${rawEndpoint}`);
    endpoint = u.hostname;
    useSSL = u.protocol === "https:";
    if (u.port)
      port = Number(u.port);
  } catch {
    endpoint = rawEndpoint.replace(/^https?:\/\//, "");
  }
  return {
    endpoint,
    port,
    useSSL,
    region: env.S3_REGION || "us-east-1",
    forcePathStyle: env.S3_FORCE_PATH_STYLE !== "false",
    accessKey: env.S3_ACCESS_KEY || "",
    secretKey: env.S3_SECRET_KEY || "",
    bucket: env.S3_BUCKET || ""
  };
}
// src/site-server/stripe.ts
import Stripe from "stripe";

class StripeService {
  stripe = null;
  constructor(secretKey, config) {
    if (secretKey) {
      this.stripe = new Stripe(secretKey, config);
    }
  }
  get client() {
    return this.stripe;
  }
  isConfigured() {
    return this.stripe !== null;
  }
  async createCustomer(email, metadata) {
    if (!this.stripe)
      throw new Error("Stripe not configured");
    return this.stripe.customers.create({ email, metadata });
  }
  async createCheckoutSession(params) {
    if (!this.stripe)
      throw new Error("Stripe not configured");
    return this.stripe.checkout.sessions.create(params);
  }
  async cancelSubscription(subscriptionId) {
    if (!this.stripe)
      throw new Error("Stripe not configured");
    return this.stripe.subscriptions.cancel(subscriptionId);
  }
  async getSubscription(subscriptionId) {
    if (!this.stripe)
      throw new Error("Stripe not configured");
    return this.stripe.subscriptions.retrieve(subscriptionId);
  }
}
// src/site-server/logger.ts
import { createRequire } from "node:module";
import pino from "pino";
function resolvePinoPretty() {
  try {
    return createRequire(import.meta.url).resolve("pino-pretty");
  } catch {
    return;
  }
}
function createLogger(service, options) {
  const isDev = true;
  const prettyTarget = isDev ? resolvePinoPretty() : undefined;
  const logger = pino({
    level: process.env.LOG_LEVEL || (isDev ? "debug" : "info"),
    name: service,
    transport: prettyTarget ? {
      target: prettyTarget,
      options: {
        colorize: true,
        translateTime: "SYS:standard"
      }
    } : undefined,
    base: { service },
    ...options
  });
  const handler = {
    get(target, prop, receiver) {
      const original = Reflect.get(target, prop, receiver);
      if (typeof original === "function" && ["info", "error", "warn", "debug", "trace", "fatal"].includes(prop)) {
        return (...args) => {
          if (args.length >= 2 && typeof args[0] === "string" && typeof args[1] === "object" && args[1] !== null) {
            const [msg, obj, ...rest] = args;
            return original.call(target, obj, msg, ...rest);
          }
          return original.apply(target, args);
        };
      }
      return original;
    }
  };
  return new Proxy(logger, handler);
}
var apiLogger = createLogger("api");
var generatorLogger = createLogger("generator");
var workerLogger = createLogger("worker");
function withCorrelationId(logger, correlationId) {
  return logger.child({ correlationId });
}
// src/site-server/jwt.ts
import { timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
function validateApiKey(key, expectedKey) {
  if (!key || !expectedKey)
    return false;
  if (key.length !== expectedKey.length)
    return false;
  return timingSafeEqual(Buffer.from(key), Buffer.from(expectedKey));
}
async function signJWT(payload, secret, expiresIn = "1h") {
  const secretKey = new TextEncoder().encode(secret);
  return new SignJWT({ ...payload }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(expiresIn).sign(secretKey);
}
var warnedAboutMissingJwtClaims = false;
async function verifyJWT(token, secret, options) {
  try {
    const secretKey = new TextEncoder().encode(secret);
    const verifyOptions = { algorithms: ["HS256"] };
    const issuer = options?.issuer?.trim();
    const audience = options?.audience?.trim();
    if (issuer)
      verifyOptions.issuer = issuer;
    if (audience)
      verifyOptions.audience = audience;
    if (!issuer && !audience && !warnedAboutMissingJwtClaims) {
      warnedAboutMissingJwtClaims = true;
      console.warn("[auth] verifyJWT called without issuer/audience validation. " + "Set JWT_ISSUER and JWT_AUDIENCE to enable strict iss/aud claim validation.");
    }
    const { payload } = await jwtVerify(token, secretKey, verifyOptions);
    return JwtPayloadSchema2.parse({
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      iat: payload.iat,
      exp: payload.exp
    });
  } catch {
    return null;
  }
}
function getRateLimitKey(ip, endpoint) {
  return `ratelimit:${ip}:${endpoint}`;
}
var Permissions = {
  canRead: (role) => ["admin", "user", "guest", "super_admin", "viewer", "editor"].includes(role),
  canWrite: (role) => ["admin", "user", "super_admin", "editor"].includes(role),
  canDelete: (role) => role === "admin" || role === "super_admin",
  canManage: (role) => role === "admin" || role === "super_admin"
};
// src/site-server/mail.ts
var DEFAULT_MAIL_TIMEOUT_MS = 7000;
function resolveTimeout(rawTimeoutMs) {
  const parsed = rawTimeoutMs ? Number.parseInt(rawTimeoutMs, 10) : NaN;
  if (!Number.isFinite(parsed) || parsed <= 0)
    return DEFAULT_MAIL_TIMEOUT_MS;
  return parsed;
}
function resolveConfig(env = process.env) {
  return {
    apiUrl: env.MAIL_API_URL?.trim() || "",
    apiKey: env.MAIL_API_KEY?.trim() || "",
    timeoutMs: resolveTimeout(env.MAIL_API_TIMEOUT_MS?.trim())
  };
}
function buildResultFromError(error) {
  const message = error instanceof Error ? error.message : String(error);
  return {
    success: false,
    reason: "network_error",
    error: `Mail send failed: ${message}`
  };
}

class HttpMailSender {
  env;
  fetchImpl;
  constructor(env = process.env, fetchImpl) {
    this.env = env;
    this.fetchImpl = fetchImpl;
  }
  async send(options, sendOptions = {}) {
    const fetchImpl = this.fetchImpl ?? globalThis.fetch;
    const { apiUrl, apiKey, timeoutMs } = resolveConfig(this.env);
    const context = sendOptions.context ? `[${sendOptions.context}] ` : "";
    const requireMailConfig = sendOptions.requireMailConfig ?? false;
    if (!apiUrl || !apiKey) {
      console.warn(`${context}Mail API URL or API key is not configured. Email not sent.`);
      return {
        success: false,
        reason: "not_configured",
        error: "MAIL_API_URL and MAIL_API_KEY must be configured."
      };
    }
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    };
    if (sendOptions.idempotencyKey) {
      headers["Idempotency-Key"] = sendOptions.idempotencyKey;
    }
    const requestBody = {
      from: options.from,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text || options.html.replace(/<[^>]*>/g, "")
    };
    try {
      const response = await fetchImpl(`${apiUrl.replace(/\/+$/, "")}/mail/send`, {
        method: "POST",
        headers,
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(timeoutMs)
      });
      if (!response.ok) {
        const status = response.status;
        const statusText = response.statusText;
        console.warn(`${context}Mail API request failed with ${status} ${statusText}`);
        return {
          success: false,
          reason: "http_error",
          status,
          statusText,
          error: `Mail API responded with status ${status}: ${statusText}`
        };
      }
      return { success: true };
    } catch (error) {
      console.warn(`${context}Mail API request failed:`, {
        error: error instanceof Error ? error.message : String(error)
      });
      return buildResultFromError(error);
    }
  }
}

class MailProxy {
  static sender = new HttpMailSender;
  static async sendMail(options, sendOptions = {}) {
    return this.sender.send(options, sendOptions);
  }
  static async sendAccountMail(options, sendOptions = {}) {
    return this.sender.send(options, {
      ...sendOptions,
      context: sendOptions.context ?? "account",
      requireMailConfig: true
    });
  }
}
// src/site-server/forms-validate.ts
var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/i;
var PHONE_PATTERN = /^\+?[\d\s\-()]{7,20}$/;
var URL_PATTERN = /^https?:\/\/[^\s]+$/i;
function isEmpty(value) {
  if (value === undefined || value === null)
    return true;
  if (typeof value === "string" && value.trim().length === 0)
    return true;
  return false;
}
function isHoneypotTriggered(data, honeypotField) {
  if (!honeypotField)
    return false;
  const val = data[honeypotField];
  return typeof val === "string" && val.trim().length > 0;
}
function validateFormData(data, spec) {
  if (isHoneypotTriggered(data, spec.honeypot)) {
    return { ok: true };
  }
  const fieldErrors = {};
  const normalized = {};
  for (const field of spec.fields) {
    const raw = data[field.name];
    const value = typeof raw === "string" ? raw.trim() : raw;
    if (field.required && isEmpty(value)) {
      fieldErrors[field.name] = "REQUIRED";
      continue;
    }
    if (isEmpty(value)) {
      normalized[field.name] = value ?? null;
      continue;
    }
    const strValue = String(value);
    switch (field.type) {
      case "email":
        normalized[field.name] = strValue.toLowerCase();
        if (!EMAIL_PATTERN.test(strValue))
          fieldErrors[field.name] = "EMAIL_INVALID";
        break;
      case "tel":
        normalized[field.name] = strValue;
        if (!PHONE_PATTERN.test(strValue))
          fieldErrors[field.name] = "PHONE_INVALID";
        break;
      case "url":
        normalized[field.name] = strValue;
        if (!URL_PATTERN.test(strValue))
          fieldErrors[field.name] = "URL_INVALID";
        break;
      case "select":
      case "radio":
        normalized[field.name] = strValue;
        if (field.options?.length && !field.options.includes(strValue)) {
          fieldErrors[field.name] = "OPTION_INVALID";
        }
        break;
      case "checkbox":
        normalized[field.name] = value === true || value === "true" || value === "1" || value === 1;
        break;
      case "date":
      case "date-range": {
        normalized[field.name] = strValue;
        const datePattern = /^\d{4}-\d{2}-\d{2}$/;
        const parts = strValue.includes(" - ") ? strValue.split(" - ").map((s) => s.trim()) : [strValue];
        if (!parts.every((p) => datePattern.test(p)))
          fieldErrors[field.name] = "INVALID";
        break;
      }
      default:
        normalized[field.name] = strValue;
        break;
    }
    if (fieldErrors[field.name])
      continue;
    if (typeof value === "string") {
      if (field.min !== undefined && strValue.length < field.min) {
        fieldErrors[field.name] = "TOO_SHORT";
        continue;
      }
      if (field.max !== undefined && strValue.length > field.max) {
        fieldErrors[field.name] = "TOO_LONG";
        continue;
      }
    }
    if (field.pattern) {
      try {
        if (!new RegExp(field.pattern).test(strValue)) {
          fieldErrors[field.name] = "INVALID";
        }
      } catch {
        fieldErrors[field.name] = "INVALID";
      }
    }
  }
  if (spec.consentRequired) {
    const consent = data.consent;
    if (consent !== true && consent !== "true") {
      fieldErrors.consent = "REQUIRED";
    }
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }
  return { ok: true, normalized };
}
// src/site-server/auth-site.ts
async function createSiteAuth(opts) {
  const secret = opts.secret?.trim();
  if (!secret)
    throw new Error("BETTER_AUTH_SECRET is not set");
  if (!opts.baseURL)
    throw new Error("BETTER_AUTH_URL / baseURL is not set");
  const { betterAuth } = await import("better-auth");
  const { drizzleAdapter } = await import("better-auth/adapters/drizzle");
  return betterAuth({
    secret,
    baseURL: opts.baseURL,
    trustedOrigins: opts.trustedOrigins,
    ...opts.advanced ? { advanced: opts.advanced } : {},
    database: drizzleAdapter(opts.db, {
      provider: "pg",
      schema: {
        user: opts.schema.user,
        session: opts.schema.session,
        account: opts.schema.account,
        verification: opts.schema.verification
      }
    }),
    emailAndPassword: { enabled: true }
  });
}
// src/site-server/admin-client.ts
import { createHmac, randomUUID } from "node:crypto";
var ADMIN_WEBS_INTEGRATION_PREFIX = "/api/integrations/webs/v1";
var WEBS_SERVICE_TOKEN_ISSUER = "urn:webs:api";
var WEBS_SERVICE_TOKEN_AUDIENCE = "urn:hiai:admin";
var WEBS_SERVICE_TOKEN_MAX_TTL_SECONDS = 60;
var WEBS_SERVICE_SCOPES = ["webs:bindings", "webs:catalog", "webs:requests", "webs:store"];
function signWebsServiceToken(opts) {
  if (!opts.secret || opts.secret.length < 16) {
    throw new SdkError2({
      code: "validation",
      apiCode: "VALIDATION_FAILED",
      message: "Service signing secret must be at least 16 characters",
      retryable: false
    });
  }
  if (!opts.siteId || !opts.siteId.trim()) {
    throw new SdkError2({
      code: "validation",
      apiCode: "VALIDATION_FAILED",
      message: "siteId is required to sign a webs-store/1 token",
      retryable: false
    });
  }
  const ttl = Math.floor(opts.ttlSeconds ?? WEBS_SERVICE_TOKEN_MAX_TTL_SECONDS);
  if (ttl < 1 || ttl > WEBS_SERVICE_TOKEN_MAX_TTL_SECONDS) {
    throw new SdkError2({
      code: "validation",
      apiCode: "VALIDATION_FAILED",
      message: `Service token TTL must be between 1 and ${WEBS_SERVICE_TOKEN_MAX_TTL_SECONDS} seconds`,
      retryable: false
    });
  }
  const iat = Math.floor(opts.nowSeconds ?? Date.now() / 1000);
  const enc = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");
  const header = enc({ alg: "HS256", typ: "JWT" });
  const claims = {
    iss: WEBS_SERVICE_TOKEN_ISSUER,
    aud: WEBS_SERVICE_TOKEN_AUDIENCE,
    iat,
    exp: iat + ttl,
    jti: opts.jti ?? randomUUID(),
    scope: [...opts.scope],
    siteId: opts.siteId
  };
  if (opts.actor)
    claims.actor = opts.actor;
  const signingInput = `${header}.${enc(claims)}`;
  const sig = createHmac("sha256", opts.secret).update(signingInput).digest("base64url");
  return `${signingInput}.${sig}`;
}
function createAdminIntegrationClient(opts) {
  const http = createHttpClient2({
    apiBase: opts.apiBase,
    fetch: opts.fetch,
    allowedOrigins: opts.allowedOrigins,
    timeoutMs: opts.timeoutMs ?? 15000
  });
  async function authHeaders(extra) {
    const token = opts.getAuthToken ? await opts.getAuthToken() : opts.tokenSigner ? signWebsServiceToken(opts.tokenSigner) : "";
    if (!token || !token.trim()) {
      throw new SdkError2({
        code: "auth",
        apiCode: "UNAUTHORIZED",
        status: 401,
        message: "Missing server-to-server authorization token",
        retryable: false
      });
    }
    return {
      Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
      "Content-Type": "application/json",
      ...extra
    };
  }
  async function unwrapData(res) {
    const requestId = res.headers.get("x-request-id") ?? undefined;
    if (!res.ok) {
      let apiCode;
      let issues;
      try {
        const body = await res.json();
        apiCode = body.error;
        if (Array.isArray(body.issues)) {
          issues = body.issues.map((i) => typeof i === "string" ? { path: "", message: i } : { path: String(i.path ?? ""), message: String(i.message ?? ""), code: i.code });
        }
      } catch {}
      throw new SdkError2({
        code: mapHttpStatusToErrorCode2(res.status),
        apiCode,
        status: res.status,
        requestId,
        issues,
        message: apiCode ?? `Admin API HTTP ${res.status}`
      });
    }
    const json = await res.json();
    return json && typeof json === "object" && "data" in json ? json.data : json;
  }
  return {
    async createBinding(input, signal) {
      const body = CreateBindingRequestSchema2.parse(input);
      const res = await http.request(`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings`, {
        method: "POST",
        headers: await authHeaders(),
        body: JSON.stringify(body),
        signal
      });
      return SiteBindingSchema2.parse(await unwrapData(res));
    },
    async listBindings(signal) {
      const res = await http.request(`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings`, {
        method: "GET",
        headers: await authHeaders(),
        signal
      });
      const data = await unwrapData(res);
      return Array.isArray(data) ? data.map((b) => SiteBindingSchema2.parse(b)) : [];
    },
    async getBinding(bindingId, signal) {
      const res = await http.request(`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings/${encodeURIComponent(bindingId)}`, { method: "GET", headers: await authHeaders(), signal });
      return SiteBindingSchema2.parse(await unwrapData(res));
    },
    async disableBinding(bindingId, operationId, signal) {
      const body = BindingLifecycleRequestSchema2.parse({ operationId });
      const res = await http.request(`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings/${encodeURIComponent(bindingId)}/disable`, { method: "POST", headers: await authHeaders(), body: JSON.stringify(body), signal });
      return SiteBindingSchema2.parse(await unwrapData(res));
    },
    async restoreBinding(bindingId, operationId, signal) {
      const body = BindingLifecycleRequestSchema2.parse({ operationId });
      const res = await http.request(`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings/${encodeURIComponent(bindingId)}/restore`, { method: "POST", headers: await authHeaders(), body: JSON.stringify(body), signal });
      return SiteBindingSchema2.parse(await unwrapData(res));
    },
    async getCatalog(input) {
      const market = parseStorefrontMarket2(input.market);
      const params = new URLSearchParams({ market });
      if (input.revision !== undefined)
        params.set("revision", String(input.revision));
      const extraHeaders = {};
      if (input.etag)
        extraHeaders["If-None-Match"] = input.etag;
      const res = await http.request(`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings/${encodeURIComponent(input.bindingId)}/catalog?${params}`, { method: "GET", headers: await authHeaders(extraHeaders), signal: input.signal });
      if (res.status === 304) {
        return { notModified: true, etag: res.headers.get("etag") ?? input.etag };
      }
      const catalog = StorefrontCatalogSnapshotSchema2.parse(await unwrapData(res));
      return {
        notModified: false,
        etag: res.headers.get("etag") ?? undefined,
        catalog
      };
    },
    async listRevisions(bindingId, signal) {
      const res = await http.request(`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings/${encodeURIComponent(bindingId)}/revisions`, { method: "GET", headers: await authHeaders(), signal });
      return await unwrapData(res);
    },
    async resolveOffer(input, signal) {
      const parsed = OfferRedirectRequestSchema2.safeParse(input);
      if (!parsed.success) {
        throw new SdkError2({
          code: "validation",
          apiCode: "VALIDATION_FAILED",
          status: 422,
          message: parsed.error.issues[0]?.message ?? "Invalid offer resolution request",
          issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message }))
        });
      }
      const qs = parsed.data.country ? `?country=${encodeURIComponent(parsed.data.country)}` : "";
      const res = await http.request(`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings/${encodeURIComponent(parsed.data.bindingId)}/offers/${encodeURIComponent(parsed.data.offerId)}${qs}`, { method: "GET", headers: await authHeaders(), signal });
      return OfferRedirectResponseSchema2.parse(await unwrapData(res));
    },
    async getTourRequestReceipt(input, signal) {
      const res = await http.request(`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings/${encodeURIComponent(input.bindingId)}/requests/${encodeURIComponent(input.eventId)}`, { method: "GET", headers: await authHeaders(), signal });
      return AdminRequestReceiptSchema2.parse(await unwrapData(res));
    }
  };
}
// src/site-server/crm.ts
var CRM_SQL_FILENAME = "crm.sql";
var crmEvents = [
  "lead_created",
  "waitlist_joined",
  "newsletter_subscribed",
  "newsletter_unsubscribed",
  "user_registered",
  "contact_form_submitted",
  "booking_created",
  "inquiry_created",
  "customer_created",
  "tour_requested"
];
async function enqueueCrm(tx, event) {
  const email = event.email.trim().toLowerCase();
  if (!crmEvents.includes(event.type) || !event.eventId.trim() || !event.source || !Number.isFinite(Date.parse(event.originalCreatedAt)) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("invalid_crm_event");
  }
  if (event.type === "newsletter_subscribed" && !(event.consent === true && event.consentSource && event.consentAt && Number.isFinite(Date.parse(event.consentAt)) && !event.unsubscribedAt)) {
    throw new Error("missing_consent_evidence");
  }
  if (event.type === "newsletter_unsubscribed" && !event.unsubscribedAt) {
    throw new Error("missing_unsubscribe_date");
  }
  const {
    eventId,
    type,
    originalCreatedAt,
    source,
    externalId,
    formId,
    name,
    company,
    phone,
    locale,
    country,
    consent,
    consentAt,
    consentSource,
    consentVersion,
    unsubscribedAt
  } = event;
  const clean = (s) => s?.split(/[?#]/)[0];
  const utm = Object.fromEntries(Object.entries(event.utm ?? {}).filter(([k, v]) => /^utm_(source|medium|campaign|term|content)$/.test(k) && typeof v === "string"));
  const payload = JSON.stringify({
    eventId,
    type,
    email,
    originalCreatedAt,
    source,
    externalId,
    formId,
    name,
    company,
    phone,
    locale,
    country,
    consent,
    consentAt,
    consentSource,
    consentVersion,
    unsubscribedAt,
    sourceUrl: clean(event.sourceUrl),
    referrer: clean(event.referrer),
    utm
  });
  return tx("insert into webs_crm.outbox(event_id,payload) values($1,$2::jsonb) on conflict(event_id) do nothing", [eventId, payload]);
}
async function enqueueTourRequest(tx, input) {
  if (!input.siteId.trim() || !TOUR_EVENT_ID_REGEX2.test(input.eventId)) {
    throw new Error("invalid_tour_event");
  }
  const phone = input.inquiry.phone?.trim() || null;
  const email = input.inquiry.email?.trim().toLowerCase() || null;
  if (!phone && !email) {
    throw new Error("missing_tour_contact");
  }
  const payload = JSON.stringify({
    tourId: input.inquiry.tourId,
    tourTitle: input.inquiry.tourTitle,
    dateFrom: input.inquiry.dateFrom ?? null,
    dateTo: input.inquiry.dateTo ?? null,
    adults: String(input.inquiry.adults),
    children: String(input.inquiry.children),
    name: input.inquiry.name,
    phone,
    email,
    channel: input.inquiry.channel,
    source: input.inquiry.source,
    locale: input.inquiry.locale
  });
  return tx("select webs_crm.tour_request($1, $2, $3, $4::jsonb)", [
    input.siteId,
    input.environment,
    input.eventId,
    payload
  ]);
}
export {
  ADMIN_WEBS_INTEGRATION_PREFIX,
  APPROVAL_PROOF_PREFIX2 as APPROVAL_PROOF_PREFIX,
  APPROVAL_TRUST_MODE_ENV2 as APPROVAL_TRUST_MODE_ENV,
  CRM_SQL_FILENAME,
  FIXTURE_APPROVAL_PROOF_SECRET2 as FIXTURE_APPROVAL_PROOF_SECRET,
  HttpMailSender,
  InMemoryOperationStore2 as InMemoryOperationStore,
  JwtPayloadSchema2 as JwtPayloadSchema,
  JwtRoleSchema2 as JwtRoleSchema,
  MailProxy,
  Permissions,
  RecognizedRoles2 as RecognizedRoles,
  StorageService,
  StripeService,
  WEBS_SERVICE_SCOPES,
  WEBS_SERVICE_TOKEN_AUDIENCE,
  WEBS_SERVICE_TOKEN_ISSUER,
  WEBS_SERVICE_TOKEN_MAX_TTL_SECONDS,
  apiLogger,
  approvalDecisionCanon2 as approvalDecisionCanon,
  approvalProofSecretsFromEnv2 as approvalProofSecretsFromEnv,
  approvalTrustMode2 as approvalTrustMode,
  createAdminIntegrationClient,
  createLogger,
  createSiteAuth,
  crmEvents,
  enqueueCrm,
  enqueueTourRequest,
  generatorLogger,
  getRateLimitKey,
  isAuthenticApproval2 as isAuthenticApproval,
  isHoneypotTriggered,
  isNumericJwtSub2 as isNumericJwtSub,
  isRecognizedRole2 as isRecognizedRole,
  pino,
  signApprovalBinding2 as signApprovalBinding,
  signJWT,
  signWebsServiceToken,
  storageConfigFromEnv,
  validateApiKey,
  validateFormData,
  verifyApprovalProof2 as verifyApprovalProof,
  verifyJWT,
  withCorrelationId,
  workerLogger
};

//# debugId=C0B4CF69B44D908564756E2164756E21
//# sourceMappingURL=server-unified.js.map
