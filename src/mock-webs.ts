/**
 * Mock/test adapter covering:
 * - Legacy `/api/v1/sites/*`
 * - Studio `/api/sites/*` (with optimistic concurrency revision conflict + idempotency)
 * - Admin integration `/api/integrations/webs/v1/*` (ETag 304, 410 OFFER_DISABLED, receipts)
 * - Guest unauthorized (`403`) isolation checks
 */
import sharedDataset from '../fixtures/webs-shared-dataset.json';
import { InMemoryIdempotencyStore } from './contracts/studio';

export const WEBS_SHARED_DATASET = sharedDataset;

export interface MockWebsFetchOptions {
	dataset?: typeof sharedDataset;
	/** Simulate a guest with no access to sites/bindings. */
	asGuest?: boolean;
}

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			'Content-Type': 'application/json',
			'x-request-id': 'mock-req-id',
			...headers,
		},
	});
}

export function createMockWebsFetch(opts: MockWebsFetchOptions = {}): typeof fetch {
	const data = opts.dataset ?? sharedDataset;
	const idempotency = new InMemoryIdempotencyStore<{ status: number; body: unknown }>();
	const siteRevisions = new Map<string, number>();
	for (const p of data.projects) {
		siteRevisions.set(p.siteId, p.revision);
		siteRevisions.set(p.siteSlug, p.revision);
	}

	const mockFetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
		const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url);
		const method = (init?.method ?? 'GET').toUpperCase();
		const path = url.pathname;

		if (opts.asGuest && (path.startsWith('/api/sites') || path.startsWith('/api/integrations/webs/v1'))) {
			return jsonResponse({ error: 'SITE_MISMATCH' }, 403);
		}

		// Legacy /api/v1/sites/:slug
		const v1SiteMatch = path.match(/^\/api\/v1\/sites\/([^/]+)$/);
		if (v1SiteMatch && method === 'GET') {
			const slug = decodeURIComponent(v1SiteMatch[1]);
			const proj = data.projects.find((p) => p.siteSlug === slug);
			if (!proj) return jsonResponse({ error: 'NOT_FOUND' }, 404);
			return jsonResponse({ site: { id: 1, slug: proj.siteSlug, name: proj.projectId, status: proj.status } });
		}

		// Studio /api/sites/:id/draft
		const draftMatch = path.match(/^\/api\/sites\/([^/]+)\/draft$/);
		if (draftMatch && method === 'PUT') {
			const siteId = decodeURIComponent(draftMatch[1]);
			const bodyText = typeof init?.body === 'string' ? init.body : '{}';
			const body = JSON.parse(bodyText) as { expectedRevision?: number; idempotencyKey?: string };
			const key = body.idempotencyKey;
			const run = () => {
				const current = siteRevisions.get(siteId) ?? 1;
				if (body.expectedRevision !== undefined && body.expectedRevision !== current) {
					return {
						status: 409,
						body: {
							error: 'REVISION_CONFLICT',
							currentRevision: current,
							serverUpdatedAt: new Date().toISOString(),
						},
					};
				}
				const next = current + 1;
				siteRevisions.set(siteId, next);
				return { status: 200, body: { siteId, revision: next, saved: true } };
			};
			if (key) {
				try {
					const { response } = idempotency.execute(key, { siteId, body }, run);
					return jsonResponse(response.body, response.status);
				} catch {
					return jsonResponse({ error: 'OPERATION_PAYLOAD_MISMATCH' }, 409);
				}
			}
			const result = run();
			return jsonResponse(result.body, result.status);
		}

		// Studio /api/sites/:id
		const studioSiteMatch = path.match(/^\/api\/sites\/([^/]+)$/);
		if (studioSiteMatch && method === 'GET') {
			const idOrSlug = decodeURIComponent(studioSiteMatch[1]);
			const proj = data.projects.find((p) => p.siteId === idOrSlug || p.siteSlug === idOrSlug);
			if (!proj) return jsonResponse({ error: 'NOT_FOUND' }, 404);
			return jsonResponse({ ...proj, revision: siteRevisions.get(proj.siteId) ?? proj.revision });
		}

		// Admin webs-store/1: GET /bindings
		if (path === '/api/integrations/webs/v1/bindings' && method === 'GET') {
			return jsonResponse({ data: data.projects });
		}

		// Admin webs-store/1: GET /bindings/:id/catalog
		const catMatch = path.match(/^\/api\/integrations\/webs\/v1\/bindings\/([^/]+)\/catalog$/);
		if (catMatch && method === 'GET') {
			const bindingId = decodeURIComponent(catMatch[1]);
			const catalog = (data.catalogs as Record<string, unknown>)[bindingId];
			if (!catalog) return jsonResponse({ error: 'CATALOG_NOT_PUBLISHED' }, 404);
			const etag = `"cat-${bindingId}-r${(catalog as { revision: number }).revision}"`;
			const reqHeaders = new Headers(init?.headers);
			if (reqHeaders.get('If-None-Match') === etag) {
				return new Response(null, { status: 304, headers: { ETag: etag } });
			}
			return jsonResponse({ data: catalog }, 200, { ETag: etag });
		}

		// Admin webs-store/1: GET /bindings/:id/offers/:offerId
		const offerMatch = path.match(/^\/api\/integrations\/webs\/v1\/bindings\/([^/]+)\/offers\/([^/]+)$/);
		if (offerMatch && method === 'GET') {
			const offerId = decodeURIComponent(offerMatch[2]);
			const offer = (data.offers as Record<string, Record<string, unknown>>)[offerId];
			if (!offer) return jsonResponse({ error: 'OFFER_NOT_FOUND' }, 404);
			if (offer.status === 410) return jsonResponse({ error: 'OFFER_DISABLED' }, 410);
			const { status: _s, ...payload } = offer;
			return jsonResponse({ data: payload }, 200);
		}

		// Admin webs-store/1: GET /bindings/:id/requests/:eventId
		const receiptMatch = path.match(/^\/api\/integrations\/webs\/v1\/bindings\/([^/]+)\/requests\/([^/]+)$/);
		if (receiptMatch && method === 'GET') {
			const eventId = decodeURIComponent(receiptMatch[2]);
			const receipt = (data.tourReceipts as Record<string, unknown>)[eventId];
			if (!receipt) return jsonResponse({ error: 'REQUEST_NOT_RECEIVED' }, 404);
			return jsonResponse({ data: receipt }, 200);
		}

		return jsonResponse({ error: 'NOT_FOUND', path }, 404);
	};

	return mockFetch as unknown as typeof fetch;
}
