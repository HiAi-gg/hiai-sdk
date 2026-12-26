/**
 * Typed error taxonomy, Webs Store / Admin integration error codes,
 * HTTP status mapping, and recursive sensitive-field redaction.
 */

export const SDK_ERROR_CODES = [
	'validation',
	'auth',
	'forbidden',
	'not_found',
	'conflict',
	'gone',
	'rate_limit',
	'transient',
	'network',
	'cancelled',
] as const;

export type SdkErrorCode = (typeof SDK_ERROR_CODES)[number];

/** Canonical error codes returned by the `webs-store/1` server-to-server API. */
export const WEBS_STORE_ERROR_CODES = [
	'UNAUTHORIZED',
	'SITE_MISMATCH',
	'BINDING_DISABLED',
	'DRAFT_IS_PREVIEW_ONLY',
	'BINDING_NOT_FOUND',
	'PROJECT_NOT_FOUND',
	'STORE_NOT_FOUND',
	'CATALOG_NOT_PUBLISHED',
	'OFFER_NOT_FOUND',
	'REQUEST_NOT_RECEIVED',
	'OPERATION_PAYLOAD_MISMATCH',
	'SITE_BOUND_TO_ANOTHER_PROJECT',
	'BINDING_CONFLICT',
	'STORE_CONFLICT',
	'OFFER_DISABLED',
	'REVISION_CONFLICT',
	'ALREADY_USED',
	'VALIDATION_FAILED',
] as const;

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

export class SdkError extends Error {
	readonly code: SdkErrorCode;
	readonly apiCode?: string;
	readonly status?: number;
	readonly requestId?: string;
	readonly retryable: boolean;
	readonly issues?: SdkErrorIssue[];

	constructor(opts: SdkErrorOptions) {
		super(opts.message, opts.cause !== undefined ? { cause: opts.cause } : undefined);
		this.name = 'SdkError';
		this.code = opts.code;
		this.apiCode = opts.apiCode;
		this.status = opts.status;
		this.requestId = opts.requestId;
		this.retryable = opts.retryable ?? isRetryableErrorCode(opts.code);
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
			message: this.message,
		};
	}
}

export function isRetryableErrorCode(code: SdkErrorCode): boolean {
	return code === 'rate_limit' || code === 'transient' || code === 'network';
}

export function mapHttpStatusToErrorCode(status: number): SdkErrorCode {
	if (status === 400 || status === 422) return 'validation';
	if (status === 401) return 'auth';
	if (status === 403) return 'forbidden';
	if (status === 404) return 'not_found';
	if (status === 409) return 'conflict';
	if (status === 410) return 'gone';
	if (status === 429) return 'rate_limit';
	if (status >= 500) return 'transient';
	return 'validation';
}

export function isSdkError(value: unknown): value is SdkError {
	return value instanceof SdkError;
}

const SENSITIVE_KEY_RE = /token|secret|password|authorization|cookie|api[-_]?key|email|phone|bearer/i;

/**
 * Recursively clones plain data structures and masks sensitive keys
 * before logging, telemetry, or error serialization.
 */
export function redactSensitive<T = unknown>(value: T, depth = 0): T {
	if (depth > 12 || value == null) return value;
	if (typeof value === 'string') {
		if (/^bearer\s+[a-z0-9._~+/=-]+$/i.test(value.trim())) {
			return 'Bearer [REDACTED]' as unknown as T;
		}
		return value;
	}
	if (Array.isArray(value)) {
		return value.map((item) => redactSensitive(item, depth + 1)) as unknown as T;
	}
	if (typeof value === 'object') {
		if (value instanceof Date || value instanceof RegExp) return value;
		const out: Record<string, unknown> = {};
		for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
			if (SENSITIVE_KEY_RE.test(key)) {
				out[key] = '[REDACTED]';
			} else {
				out[key] = redactSensitive(val, depth + 1);
			}
		}
		return out as T;
	}
	return value;
}
