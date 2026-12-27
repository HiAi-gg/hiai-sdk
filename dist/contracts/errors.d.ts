/**
 * Typed error taxonomy, Webs Store / Admin integration error codes,
 * HTTP status mapping, and recursive sensitive-field redaction.
 */
export declare const SDK_ERROR_CODES: readonly ["validation", "auth", "forbidden", "not_found", "conflict", "gone", "rate_limit", "transient", "network", "cancelled"];
export type SdkErrorCode = (typeof SDK_ERROR_CODES)[number];
/** Canonical error codes returned by the `webs-store/1` server-to-server API. */
export declare const WEBS_STORE_ERROR_CODES: readonly ["UNAUTHORIZED", "SITE_MISMATCH", "BINDING_DISABLED", "DRAFT_IS_PREVIEW_ONLY", "BINDING_NOT_FOUND", "PROJECT_NOT_FOUND", "STORE_NOT_FOUND", "CATALOG_NOT_PUBLISHED", "OFFER_NOT_FOUND", "REQUEST_NOT_RECEIVED", "OPERATION_PAYLOAD_MISMATCH", "SITE_BOUND_TO_ANOTHER_PROJECT", "BINDING_CONFLICT", "STORE_CONFLICT", "OFFER_DISABLED", "REVISION_CONFLICT", "ALREADY_USED", "VALIDATION_FAILED"];
export type WebsStoreErrorCode = (typeof WEBS_STORE_ERROR_CODES)[number];
export interface SdkErrorIssue {
    path: string;
    message: string;
    code?: string;
}
export interface SdkErrorOptions {
    code: SdkErrorCode;
    message: string;
    apiCode?: string;
    status?: number;
    requestId?: string;
    retryable?: boolean;
    issues?: SdkErrorIssue[];
    cause?: unknown;
}
export declare class SdkError extends Error {
    readonly code: SdkErrorCode;
    readonly apiCode?: string;
    readonly status?: number;
    readonly requestId?: string;
    readonly retryable: boolean;
    readonly issues?: SdkErrorIssue[];
    constructor(opts: SdkErrorOptions);
    toJSON(): {
        name: string;
        code: "forbidden" | "not_found" | "conflict" | "cancelled" | "network" | "validation" | "auth" | "gone" | "rate_limit" | "transient";
        apiCode: string | undefined;
        status: number | undefined;
        requestId: string | undefined;
        retryable: boolean;
        issues: SdkErrorIssue[] | undefined;
        message: string;
    };
}
export declare function isRetryableErrorCode(code: SdkErrorCode): boolean;
export declare function mapHttpStatusToErrorCode(status: number): SdkErrorCode;
export declare function isSdkError(value: unknown): value is SdkError;
/**
 * Recursively clones plain data structures and masks sensitive keys
 * before logging, telemetry, or error serialization.
 */
export declare function redactSensitive<T = unknown>(value: T, depth?: number): T;
