// src/contracts/bindings.ts
import { z } from "zod";

// src/contracts/errors.ts
var SDK_ERROR_CODES2 = [
  "validation",
  "auth",
  "forbidden",
  "not_found",
  "conflict",
  "gone",
  "rate_limit",
  "transient",
  "network",
  "cancelled"
];
var WEBS_STORE_ERROR_CODES2 = [
  "UNAUTHORIZED",
  "SITE_MISMATCH",
  "BINDING_DISABLED",
  "DRAFT_IS_PREVIEW_ONLY",
  "BINDING_NOT_FOUND",
  "PROJECT_NOT_FOUND",
  "STORE_NOT_FOUND",
  "CATALOG_NOT_PUBLISHED",
  "OFFER_NOT_FOUND",
  "REQUEST_NOT_RECEIVED",
  "OPERATION_PAYLOAD_MISMATCH",
  "SITE_BOUND_TO_ANOTHER_PROJECT",
  "BINDING_CONFLICT",
  "STORE_CONFLICT",
  "OFFER_DISABLED",
  "REVISION_CONFLICT",
  "ALREADY_USED",
  "VALIDATION_FAILED"
];

class SdkError2 extends Error {
  code;
  apiCode;
  status;
  requestId;
  retryable;
  issues;
  constructor(opts) {
    super(opts.message, opts.cause !== undefined ? { cause: opts.cause } : undefined);
    this.name = "SdkError";
    this.code = opts.code;
    this.apiCode = opts.apiCode;
    this.status = opts.status;
    this.requestId = opts.requestId;
    this.retryable = opts.retryable ?? isRetryableErrorCode2(opts.code);
    this.issues = opts.issues;
  }
  toJSON() {
    return {
      name: this.name,
      code: this.code,
      apiCode: this.apiCode,
      status: this.status,
      requestId: this.requestId,
      retryable: this.retryable,
      issues: this.issues,
      message: this.message
    };
  }
}
function isRetryableErrorCode2(code) {
  return code === "rate_limit" || code === "transient" || code === "network";
}
function mapHttpStatusToErrorCode2(status) {
  if (status === 400 || status === 422)
    return "validation";
  if (status === 401)
    return "auth";
  if (status === 403)
    return "forbidden";
  if (status === 404)
    return "not_found";
  if (status === 409)
    return "conflict";
  if (status === 410)
    return "gone";
  if (status === 429)
    return "rate_limit";
  if (status >= 500)
    return "transient";
  return "validation";
}
function isSdkError2(value) {
  return value instanceof SdkError2;
}
var SENSITIVE_KEY_RE = /token|secret|password|authorization|cookie|api[-_]?key|email|phone|bearer/i;
function redactSensitive2(value, depth = 0) {
  if (depth > 12 || value == null)
    return value;
  if (typeof value === "string") {
    if (/^bearer\s+[a-z0-9._~+/=-]+$/i.test(value.trim())) {
      return "Bearer [REDACTED]";
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactSensitive2(item, depth + 1));
  }
  if (typeof value === "object") {
    if (value instanceof Date || value instanceof RegExp)
      return value;
    const out = {};
    for (const [key, val] of Object.entries(value)) {
      if (SENSITIVE_KEY_RE.test(key)) {
        out[key] = "[REDACTED]";
      } else {
        out[key] = redactSensitive2(val, depth + 1);
      }
    }
    return out;
  }
  return value;
}

// src/contracts/bindings.ts
var SiteIdSchema2 = z.string().min(1).max(128).refine((v) => v.trim() === v && v.length > 0, "siteId must not have leading/trailing whitespace");
var BindingEnvironmentSchema2 = z.enum(["preview", "production"]);
var BindingStatusSchema2 = z.enum(["active", "disabled"]);
var SiteBindingSchema2 = z.object({
  bindingId: z.string().min(1),
  projectId: z.string().min(1),
  siteId: SiteIdSchema2,
  siteSlug: z.string().min(1),
  environment: BindingEnvironmentSchema2,
  tenantId: z.string().min(1),
  storeId: z.string().min(1),
  status: BindingStatusSchema2,
  revision: z.number().int().nonnegative(),
  updatedAt: z.string().min(1)
});
var CreateBindingRequestSchema2 = z.object({
  operationId: z.string().min(1).max(160),
  projectId: z.string().min(1),
  siteId: SiteIdSchema2,
  siteSlug: z.string().min(1),
  environment: BindingEnvironmentSchema2,
  storeId: z.string().min(1).optional(),
  storeName: z.string().min(1).max(200).optional()
});
var BindingLifecycleRequestSchema2 = z.object({
  operationId: z.string().min(1).max(160)
});
function adaptLegacySiteId2(id) {
  if (typeof id === "number") {
    if (!Number.isFinite(id) || !Number.isInteger(id) || id < 0) {
      throw new SdkError2({
        code: "validation",
        apiCode: "VALIDATION_FAILED",
        message: `Invalid legacy numeric siteId: ${String(id)}`,
        issues: [{ path: "siteId", message: "Expected a non-negative integer or non-empty string" }]
      });
    }
    return String(id);
  }
  const trimmed = id.trim();
  if (!trimmed) {
    throw new SdkError2({
      code: "validation",
      apiCode: "VALIDATION_FAILED",
      message: "siteId must be a non-empty string",
      issues: [{ path: "siteId", message: "Required non-empty string" }]
    });
  }
  return trimmed;
}
function isSameSiteBindingScope2(a, b) {
  return a.projectId === b.projectId && a.siteId === b.siteId && a.environment === b.environment && a.tenantId === b.tenantId && a.storeId === b.storeId;
}

export { SDK_ERROR_CODES2, WEBS_STORE_ERROR_CODES2, SdkError2, isRetryableErrorCode2, mapHttpStatusToErrorCode2, isSdkError2, redactSensitive2, SiteIdSchema2, BindingEnvironmentSchema2, BindingStatusSchema2, SiteBindingSchema2, CreateBindingRequestSchema2, BindingLifecycleRequestSchema2, adaptLegacySiteId2, isSameSiteBindingScope2 };

//# debugId=56851939BE3A471664756E2164756E21
//# sourceMappingURL=chunk-hdz2rgvg.js.map
