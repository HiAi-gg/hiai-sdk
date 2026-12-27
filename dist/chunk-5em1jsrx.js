import {
  SdkError2,
  mapHttpStatusToErrorCode2
} from "./chunk-hdz2rgvg.js";

// src/site-client/http.ts
function normalizeBase2(apiBase) {
  return apiBase.replace(/\/+$/, "");
}
function generateRequestId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}
function resolveOrigin(url) {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}
function createHttpClient2(opts) {
  const base = normalizeBase2(opts.apiBase);
  const fetchImpl = opts.fetch ?? globalThis.fetch;
  const defaultTimeoutMs = opts.timeoutMs ?? 15000;
  const allowedOrigins = opts.allowedOrigins ? new Set(opts.allowedOrigins.map((o) => resolveOrigin(o) ?? o)) : null;
  async function request(path, init = {}) {
    const url = /^https?:\/\//i.test(path) ? path : `${base}${path.startsWith("/") ? "" : "/"}${path}`;
    if (allowedOrigins) {
      const origin = resolveOrigin(url);
      if (!origin || !allowedOrigins.has(origin)) {
        throw new SdkError2({
          code: "forbidden",
          apiCode: "ORIGIN_NOT_ALLOWED",
          message: `Blocked request to disallowed origin: ${origin ?? url}`,
          retryable: false
        });
      }
    }
    const requestId = init.requestId ?? generateRequestId();
    const timeoutMs = init.timeoutMs ?? defaultTimeoutMs;
    const controller = new AbortController;
    let timedOut = false;
    const timer = timeoutMs > 0 ? setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs) : null;
    const onExternalAbort = () => controller.abort(init.signal?.reason);
    if (init.signal) {
      if (init.signal.aborted) {
        if (timer)
          clearTimeout(timer);
        throw new SdkError2({
          code: "cancelled",
          requestId,
          message: "Request was cancelled before starting",
          retryable: false
        });
      }
      init.signal.addEventListener("abort", onExternalAbort, { once: true });
    }
    const headers = new Headers(opts.defaultHeaders);
    if (init.headers) {
      new Headers(init.headers).forEach((v, k) => headers.set(k, v));
    }
    if (!headers.has("x-request-id"))
      headers.set("x-request-id", requestId);
    try {
      return await fetchImpl(url, {
        ...init,
        headers,
        signal: controller.signal
      });
    } catch (err) {
      if (timedOut) {
        throw new SdkError2({
          code: "transient",
          apiCode: "TIMEOUT",
          requestId,
          message: `Request timed out after ${timeoutMs}ms`,
          retryable: true,
          cause: err
        });
      }
      if (init.signal?.aborted) {
        throw new SdkError2({
          code: "cancelled",
          requestId,
          message: "Request cancelled by caller",
          retryable: false,
          cause: err
        });
      }
      throw new SdkError2({
        code: "network",
        requestId,
        message: err instanceof Error ? err.message : "Network request failed",
        retryable: true,
        cause: err
      });
    } finally {
      if (timer)
        clearTimeout(timer);
      init.signal?.removeEventListener("abort", onExternalAbort);
    }
  }
  async function requestJson(path, init = {}) {
    const res = await request(path, init);
    const requestId = res.headers.get("x-request-id") ?? init.requestId;
    if (!res.ok) {
      let apiCode;
      let message = `HTTP ${res.status}`;
      let issues;
      try {
        const body = await res.json();
        if (typeof body.error === "string")
          apiCode = body.error;
        if (typeof body.message === "string")
          message = body.message;
        else if (apiCode)
          message = apiCode;
        if (Array.isArray(body.issues)) {
          issues = body.issues.map((i) => ({
            path: String(i.path ?? ""),
            message: String(i.message ?? ""),
            code: i.code
          }));
        }
      } catch {}
      throw new SdkError2({
        code: mapHttpStatusToErrorCode2(res.status),
        apiCode,
        status: res.status,
        requestId,
        issues,
        message
      });
    }
    return await res.json();
  }
  return { request, requestJson };
}

export { normalizeBase2, createHttpClient2 };

//# debugId=73B92931A279031364756E2164756E21
//# sourceMappingURL=chunk-5em1jsrx.js.map
