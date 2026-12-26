/**
 * Server-only Admin integration client for the `webs-store/1` contract
 * (`/api/integrations/webs/v1`).
 * NEVER import this module into browser bundles — it signs/uses short-lived
 * server-to-server bearer tokens and handles binding, catalog, offer resolution,
 * and privacy-safe tour request receipts.
 */
import {
	BindingLifecycleRequestSchema,
	CreateBindingRequestSchema,
	SiteBindingSchema,
	type CreateBindingRequest,
	type SiteBinding,
} from '../contracts/bindings';
import {
	OfferRedirectRequestSchema,
	OfferRedirectResponseSchema,
	StorefrontCatalogSnapshotSchema,
	type OfferRedirectResponse,
	type StorefrontCatalogSnapshot,
	type StorefrontMarket,
} from '../contracts/storefront';
import { TourInquiryReceiptSchema, type TourInquiryReceipt } from '../contracts/travel';
import { SdkError, mapHttpStatusToErrorCode } from '../contracts/errors';
import { createHttpClient, type FetchImpl } from '../site-client/http';

export const ADMIN_WEBS_INTEGRATION_PREFIX = '/api/integrations/webs/v1' as const;

export interface AdminIntegrationClientOptions {
	apiBase: string;
	/** Called per request to supply a short-lived server-signed Bearer token. */
	getAuthToken: () => string | Promise<string>;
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
		const token = await opts.getAuthToken();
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
					issues?: Array<{ path?: string; message?: string; code?: string }>;
				};
				apiCode = body.error;
				if (Array.isArray(body.issues)) {
					issues = body.issues.map((i) => ({
						path: String(i.path ?? ''),
						message: String(i.message ?? ''),
						code: i.code,
					}));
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
			const params = new URLSearchParams({ market: input.market });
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
			// Strict validation guarantees caller cannot sneak a destination `url`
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
		): Promise<TourInquiryReceipt> {
			const res = await http.request(
				`${ADMIN_WEBS_INTEGRATION_PREFIX}/bindings/${encodeURIComponent(input.bindingId)}/requests/${encodeURIComponent(input.eventId)}`,
				{ method: 'GET', headers: await authHeaders(), signal },
			);
			return TourInquiryReceiptSchema.parse(await unwrapData(res));
		},
	};
}

export type AdminIntegrationClient = ReturnType<typeof createAdminIntegrationClient>;
