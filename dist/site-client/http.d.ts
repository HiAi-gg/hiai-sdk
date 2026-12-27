export declare function normalizeBase(apiBase: string): string;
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
/**
 * Shared origin-checked, timeout-aware, AbortSignal-safe HTTP transport
 * that normalizes errors into typed `SdkError` instances.
 */
export declare function createHttpClient(opts: HttpClientOptions): {
    request: (path: string, init?: HttpRequestOptions) => Promise<Response>;
    requestJson: <T>(path: string, init?: HttpRequestOptions) => Promise<T>;
};
export type HttpClient = ReturnType<typeof createHttpClient>;
