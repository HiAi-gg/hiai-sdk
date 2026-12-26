import { SdkError, mapHttpStatusToErrorCode } from '../contracts/errors';

export function normalizeBase(apiBase: string): string {
  return apiBase.replace(/\/+$/, '');
}

export type FetchImpl = typeof fetch;

export interface HttpClientOptions {
  apiBase: string;
  fetch?: FetchImpl;
  /** Allowlisted origin(s) for outgoing requests (e.g. `['https://api.example.com']`). */
  allowedOrigins?: ReadonlyArray<string>;
  /** Request timeout in milliseconds (default: 15000). */
  timeoutMs?: number;
  defaultHeaders?: Record<string, string>;
}

export interface HttpRequestOptions extends Omit<RequestInit, 'signal'> {
  signal?: AbortSignal;
  timeoutMs?: number;
  requestId?: string;
}

function generateRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function resolveOrigin(url: string): string | null {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

/**
 * Shared origin-checked, timeout-aware, AbortSignal-safe HTTP transport
 * that normalizes errors into typed `SdkError` instances.
 */
export function createHttpClient(opts: HttpClientOptions) {
  const base = normalizeBase(opts.apiBase);
  const fetchImpl = opts.fetch ?? globalThis.fetch;
  const defaultTimeoutMs = opts.timeoutMs ?? 15_000;
  const allowedOrigins = opts.allowedOrigins
    ? new Set(opts.allowedOrigins.map((o) => resolveOrigin(o) ?? o))
    : null;

  async function request(path: string, init: HttpRequestOptions = {}): Promise<Response> {
    const url = /^https?:\/\//i.test(path) ? path : `${base}${path.startsWith('/') ? '' : '/'}${path}`;
    if (allowedOrigins) {
      const origin = resolveOrigin(url);
      if (!origin || !allowedOrigins.has(origin)) {
        throw new SdkError({
          code: 'forbidden',
          apiCode: 'ORIGIN_NOT_ALLOWED',
          message: `Blocked request to disallowed origin: ${origin ?? url}`,
          retryable: false,
        });
      }
    }

    const requestId = init.requestId ?? generateRequestId();
    const timeoutMs = init.timeoutMs ?? defaultTimeoutMs;
    const controller = new AbortController();
    let timedOut = false;

    const timer =
      timeoutMs > 0
        ? setTimeout(() => {
            timedOut = true;
            controller.abort();
          }, timeoutMs)
        : null;

    const onExternalAbort = () => controller.abort(init.signal?.reason);
    if (init.signal) {
      if (init.signal.aborted) {
        if (timer) clearTimeout(timer);
        throw new SdkError({
          code: 'cancelled',
          requestId,
          message: 'Request was cancelled before starting',
          retryable: false,
        });
      }
      init.signal.addEventListener('abort', onExternalAbort, { once: true });
    }

    const headers = new Headers(opts.defaultHeaders);
    if (init.headers) {
      new Headers(init.headers).forEach((v, k) => headers.set(k, v));
    }
    if (!headers.has('x-request-id')) headers.set('x-request-id', requestId);

    try {
      return await fetchImpl(url, {
        ...init,
        headers,
        signal: controller.signal,
      });
    } catch (err) {
      if (timedOut) {
        throw new SdkError({
          code: 'transient',
          apiCode: 'TIMEOUT',
          requestId,
          message: `Request timed out after ${timeoutMs}ms`,
          retryable: true,
          cause: err,
        });
      }
      if (init.signal?.aborted) {
        throw new SdkError({
          code: 'cancelled',
          requestId,
          message: 'Request cancelled by caller',
          retryable: false,
          cause: err,
        });
      }
      throw new SdkError({
        code: 'network',
        requestId,
        message: err instanceof Error ? err.message : 'Network request failed',
        retryable: true,
        cause: err,
      });
    } finally {
      if (timer) clearTimeout(timer);
      init.signal?.removeEventListener('abort', onExternalAbort);
    }
  }

  async function requestJson<T>(path: string, init: HttpRequestOptions = {}): Promise<T> {
    const res = await request(path, init);
    const requestId = res.headers.get('x-request-id') ?? init.requestId;
    if (!res.ok) {
      let apiCode: string | undefined;
      let message = `HTTP ${res.status}`;
      let issues: Array<{ path: string; message: string; code?: string }> | undefined;
      try {
        const body = (await res.json()) as {
          error?: string;
          message?: string;
          issues?: Array<{ path?: string; message?: string; code?: string }>;
        };
        if (typeof body.error === 'string') apiCode = body.error;
        if (typeof body.message === 'string') message = body.message;
        else if (apiCode) message = apiCode;
        if (Array.isArray(body.issues)) {
          issues = body.issues.map((i) => ({
            path: String(i.path ?? ''),
            message: String(i.message ?? ''),
            code: i.code,
          }));
        }
      } catch {
        // non-JSON error body
      }
      throw new SdkError({
        code: mapHttpStatusToErrorCode(res.status),
        apiCode,
        status: res.status,
        requestId,
        issues,
        message,
      });
    }
    return (await res.json()) as T;
  }

  return { request, requestJson };
}

export type HttpClient = ReturnType<typeof createHttpClient>;
