/**
 * Server-only Admin integration client for the `webs-store/1` contract
 * (`/api/integrations/webs/v1`).
 * NEVER import this module into browser bundles — it signs short-lived HS256
 * service tokens (`<= 60s`) and handles bindings, catalog (`ETag`/`304`),
 * offer resolution (`410 OFFER_DISABLED`), and PII-free request receipts.
 */
import { createHmac, randomUUID } from 'node:crypto';
import {
	BindingLifecycleRequestSchema,
	CreateBindingRequestSchema,
	SiteBindingSchema,
	type CreateBindingRequest,
	type SiteBinding,
} from '../contracts/bindings';
import {
	AdminRequestReceiptSchema,
	OfferRedirectRequestSchema,
	OfferRedirectResponseSchema,
	StorefrontCatalogSnapshotSchema,
	parseStorefrontMarket,
	type AdminRequestReceipt,
	type OfferRedirectResponse,
	type StorefrontCatalogSnapshot,
	type StorefrontMarket,
} from '../contracts/storefront';
import { SdkError, mapHttpStatusToErrorCode } from '../contracts/errors';
import { createHttpClient, type FetchImpl } from '../site-client/http';

export const ADMIN_WEBS_INTEGRATION_PREFIX = '/api/integrations/webs/v1' as const;
export const WEBS_SERVICE_TOKEN_ISSUER = 'urn:webs:api' as const;
export const WEBS_SERVICE_TOKEN_AUDIENCE = 'urn:hiai:admin' as const;
export const WEBS_SERVICE_TOKEN_MAX_TTL_SECONDS = 60 as const;

export const WEBS_SERVICE_SCOPES = ['webs:bindings', 'webs:catalog', 'webs:requests', 'webs:store'] as const;
export type WebsServiceScope = (typeof WEBS_SERVICE_SCOPES)[number];

export interface SignWebsServiceTokenOptions {
	secret: string;
	siteId: string;
	scope: ReadonlyArray<WebsServiceScope>;
	actor?: string;
	ttlSeconds?: number;
	jti?: string;
	nowSeconds?: number;
}

/**
 * Signs a short-lived HS256 service-to-service JWT matching the HiAi-Admin `webs-store/1` contract:
 * `iss: "urn:webs:api"`, `aud: "urn:hiai:admin"`, whole-second `iat`/`exp` (`exp - iat <= 60`),
 * unique `jti`, `scope[]`, `siteId` (string), and optional `actor`.
 */
export function signWebsServiceToken(opts: SignWebsServiceTokenOptions): string {
	if (!opts.secret || opts.secret.length < 16) {
		throw new SdkError({
			code: 'validation',
			apiCode: 'VALIDATION_FAILED',
			message: 'Service signing secret must be at least 16 characters',
			retryable: false,
		});
	}
	if (!opts.siteId || !opts.siteId.trim()) {
		throw new SdkError({
			code: 'validation',
			apiCode: 'VALIDATION_FAILED',
			message: 'siteId is required to sign a webs-store/1 token',
			retryable: false,
		});
	}
	const ttl = Math.floor(opts.ttlSeconds ?? WEBS_SERVICE_TOKEN_MAX_TTL_SECONDS);
	if (ttl < 1 || ttl > WEBS_SERVICE_TOKEN_MAX_TTL_SECONDS) {
		throw new SdkError({
			code: 'validation',
			apiCode: 'VALIDATION_FAILED',
			message: `Service token TTL must be between 1 and ${WEBS_SERVICE_TOKEN_MAX_TTL_SECONDS} seconds`,
			retryable: false,
		});
	}
	const iat = Math.floor(opts.nowSeconds ?? Date.now() / 1000);
	const enc = (v: unknown) => Buffer.from(JSON.stringify(v)).toString('base64url');
	const header = enc({ alg: 'HS256', typ: 'JWT' });
	const claims: Record<string, unknown> = {
		iss: WEBS_SERVICE_TOKEN_ISSUER,
		aud: WEBS_SERVICE_TOKEN_AUDIENCE,
		iat,
		exp: iat + ttl,
		jti: opts.jti ?? randomUUID(),
		scope: [...opts.scope],
		siteId: opts.siteId,
	};
	if (opts.actor) claims.actor = opts.actor;
	const signingInput = `${header}.${enc(claims)}`;
	const sig = createHmac('sha256', opts.secret).update(signingInput).digest('base64url');
	return `${signingInput}.${sig}`;
}

export interface AdminIntegrationClientOptions {
	apiBase: string;
	/** Called per request to supply a short-lived server-signed Bearer token. */
	getAuthToken?: () => string | Promise<string>;
	/** Alternatively supply signing parameters to auto-sign per request (HS256, <=60s). */
	tokenSigner?: Omit<SignWebsServiceTokenOptions, 'jti' | 'nowSeconds'>;
	fetch?: FetchImpl;
	allowedOrigins?: ReadonlyArray<string>;
	timeoutMs?: number;
}

export interface GetCatalogInput {
	bindingId: string;
	market: StorefrontMarket;
	revision?: number | 'draft';
	etag?: string;
	signal?: AbortSignal;
}

export type GetCatalogResult =
	| { notModified: true; etag?: string }
	| { notModified: false; etag?: string; catalog: StorefrontCatalogSnapshot };

export function createAdminIntegrationClient(opts: AdminIntegrationClientOptions) {
	const http = createHttpClient({
		apiBase: opts.apiBase,
		fetch: opts.fetch,
		allowedOrigins: opts.allowedOrigins,
		timeoutMs: opts.timeoutMs ?? 15_000,
	});

	async function authHeaders(extra?: Record<string, string>): Promise<Record<string, string>> {
		const token = opts.getAuthToken
			? await opts.getAuthToken()
			: opts.tokenSigner
				? signWebsServiceToken(opts.tokenSigner)
				: '';
		if (!token || !token.trim()) {
			throw new SdkError({
				code: 'auth',
				apiCode: 'UNAUTHORIZED',
				status: 401,
				message: 'Missing server-to-server authorization token',
				retryable: false,
			});
		}
		return {
			Authorization: token.startsWith('Bearer ') ? token : `Bearer ${token}`,
			'Content-Type': 'application/json',
			...extra,
		};
	}

	async function unwrapData<T>(res: Response): Promise<T> {
		const requestId = res.headers.get('x-request-id') ?? undefined;
		if (!res.ok) {
			let apiCode: string | undefined;
			let issues: Array<{ path: string; message: string; code?: string }> | undefined;
			try {
				const body = (await res.json()) as {
					error?: string;
					issues?: Array<string | { path?: string; message?: string; code?: string }>;
				};
				apiCode = body.error;
				if (Array.isArray(body.issues)) {
					issues = body.issues.map((i) =>
						typeof i === 'string'
							? { path: '', message: i }
							: { path: String(i.path ?? ''), message: String(i.message ?? ''), code: i.code },
					);
				}
			} catch {
				// non-JSON
			}
			throw new SdkError({
				code: mapHttpStatusToErrorCode(res.status),
				apiCode,
				status: res.status,
				requestId,
				issues,
				message: apiCode ?? `Admin API HTTP ${res.status}`,
			});
		}
		const json = (await res.json()) as { data?: T } & T;
		return (json && typeof json === 'object' && 'data' in json ? json.data : json) as T;
	}

	return {
		async createBinding(input: CreateBindingRequest, signal?: AbortSignal): Promise<SiteBinding> {
			const body = CreateBindingRequestSchema.parse(input);
			const res = await http.request(`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings`, {
				method: 'POST',
				headers: await authHeaders(),
				body: JSON.stringify(body),
				signal,
			});
			return SiteBindingSchema.parse(await unwrapData(res));
		},

		async listBindings(signal?: AbortSignal): Promise<SiteBinding[]> {
			const res = await http.request(`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings`, {
				method: 'GET',
				headers: await authHeaders(),
				signal,
			});
			const data = await unwrapData<unknown[]>(res);
			return Array.isArray(data) ? data.map((b) => SiteBindingSchema.parse(b)) : [];
		},

		async getBinding(bindingId: string, signal?: AbortSignal): Promise<SiteBinding> {
			const res = await http.request(
				`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings/${encodeURIComponent(bindingId)}`,
				{ method: 'GET', headers: await authHeaders(), signal },
			);
			return SiteBindingSchema.parse(await unwrapData(res));
		},

		async disableBinding(bindingId: string, operationId: string, signal?: AbortSignal): Promise<SiteBinding> {
			const body = BindingLifecycleRequestSchema.parse({ operationId });
			const res = await http.request(
				`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings/${encodeURIComponent(bindingId)}/disable`,
				{ method: 'POST', headers: await authHeaders(), body: JSON.stringify(body), signal },
			);
			return SiteBindingSchema.parse(await unwrapData(res));
		},

		async restoreBinding(bindingId: string, operationId: string, signal?: AbortSignal): Promise<SiteBinding> {
			const body = BindingLifecycleRequestSchema.parse({ operationId });
			const res = await http.request(
				`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings/${encodeURIComponent(bindingId)}/restore`,
				{ method: 'POST', headers: await authHeaders(), body: JSON.stringify(body), signal },
			);
			return SiteBindingSchema.parse(await unwrapData(res));
		},

		async getCatalog(input: GetCatalogInput): Promise<GetCatalogResult> {
			const market = parseStorefrontMarket(input.market);
			const params = new URLSearchParams({ market });
			if (input.revision !== undefined) params.set('revision', String(input.revision));
			const extraHeaders: Record<string, string> = {};
			if (input.etag) extraHeaders['If-None-Match'] = input.etag;

			const res = await http.request(
				`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings/${encodeURIComponent(input.bindingId)}/catalog?${params}`,
				{ method: 'GET', headers: await authHeaders(extraHeaders), signal: input.signal },
			);

			if (res.status === 304) {
				return { notModified: true, etag: res.headers.get('etag') ?? input.etag };
			}
			const catalog = StorefrontCatalogSnapshotSchema.parse(await unwrapData(res));
			return {
				notModified: false,
				etag: res.headers.get('etag') ?? undefined,
				catalog,
			};
		},

		async listRevisions(bindingId: string, signal?: AbortSignal): Promise<Array<{ revision: number; publishedAt: string }>> {
			const res = await http.request(
				`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings/${encodeURIComponent(bindingId)}/revisions`,
				{ method: 'GET', headers: await authHeaders(), signal },
			);
			return await unwrapData<Array<{ revision: number; publishedAt: string }>>(res);
		},

		async resolveOffer(
			input: { bindingId: string; offerId: string; country?: string },
			signal?: AbortSignal,
		): Promise<OfferRedirectResponse> {
			const parsed = OfferRedirectRequestSchema.safeParse(input);
			if (!parsed.success) {
				throw new SdkError({
					code: 'validation',
					apiCode: 'VALIDATION_FAILED',
					status: 422,
					message: parsed.error.issues[0]?.message ?? 'Invalid offer resolution request',
					issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
				});
			}
			const qs = parsed.data.country ? `?country=${encodeURIComponent(parsed.data.country)}` : '';
			const res = await http.request(
				`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings/${encodeURIComponent(parsed.data.bindingId)}/offers/${encodeURIComponent(parsed.data.offerId)}${qs}`,
				{ method: 'GET', headers: await authHeaders(), signal },
			);
			return OfferRedirectResponseSchema.parse(await unwrapData(res));
		},

		async getTourRequestReceipt(
			input: { bindingId: string; eventId: string },
			signal?: AbortSignal,
		): Promise<AdminRequestReceipt> {
			const res = await http.request(
				`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings/${encodeURIComponent(input.bindingId)}/requests/${encodeURIComponent(input.eventId)}`,
				{ method: 'GET', headers: await authHeaders(), signal },
			);
			return AdminRequestReceiptSchema.parse(await unwrapData(res));
		},
	};
}

export type AdminIntegrationClient = ReturnType<typeof createAdminIntegrationClient>;
