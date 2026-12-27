import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
	SdkError,
	adaptLegacyRegionToMarket,
	adaptLegacySiteId,
	assertSafeTemplateManifest,
	canApplyToResource,
	collectionNeedsHotspotVerification,
	createEmptyListResult,
	formatMinorMoney,
	isSameSiteBindingScope,
	mergeBrandAndVisitorPrefs,
	parseLegacyThemePrefsSafe,
	parseListQuery,
	parseStorefrontMarket,
	redactSensitive,
	sanitizeDomainVerification,
	sanitizeDuplicatedSiteConfig,
	serializeListQuery,
	validateBrowserTourInquiry,
	validatePublishThemeConfig,
	InMemoryIdempotencyStore,
	OfferRedirectRequestSchema,
	SDK_COMPATIBILITY_MATRIX,
	THEME_STYLES,
	TourInquiryReceiptSchema,
} from './index';
import { createHttpClient } from '../site-client/http';
import { createWebsClient } from '../site-client/create-client';
import { createAdminIntegrationClient, signWebsServiceToken } from '../site-server/admin-client';
import { WEBS_SHARED_DATASET, createMockWebsFetch } from '../mock-webs';

describe('errors & redaction', () => {
	test('redacts sensitive keys and bearer strings recursively', () => {
		const out = redactSensitive({
			serviceToken: 'secret-123',
			nested: { email: 'a@example.com', phone: '+123', auth: 'Bearer eyJhbGciOiJIUzI1NiJ9' },
			safe: 'ok',
		});
		expect(out.serviceToken).toBe('[REDACTED]');
		expect(out.nested.email).toBe('[REDACTED]');
		expect(out.nested.phone).toBe('[REDACTED]');
		expect(out.nested.auth).toBe('Bearer [REDACTED]');
		expect(out.safe).toBe('ok');
	});
});

describe('composite bindings', () => {
	test('preserves leading-zero string siteId and UUID without Number coercion', () => {
		expect(adaptLegacySiteId('007')).toBe('007');
		expect(adaptLegacySiteId('550e8400-e29b-41d4-a716-446655440000')).toBe('550e8400-e29b-41d4-a716-446655440000');
		expect(adaptLegacySiteId(42)).toBe('42');
		expect(() => adaptLegacySiteId('')).toThrow(SdkError);
		expect(() => adaptLegacySiteId(-1)).toThrow(SdkError);
	});

	test('isolates two projects of the same owner', () => {
		const [a, b] = WEBS_SHARED_DATASET.projects;
		expect(
			isSameSiteBindingScope(
				a as Parameters<typeof isSameSiteBindingScope>[0],
				b as Parameters<typeof isSameSiteBindingScope>[1],
			),
		).toBe(false);
	});
});

describe('data-only template manifest', () => {
	const base = {
		id: 'storefront-v1',
		version: '1.0.0',
		kind: 'storefront',
		name: 'Storefront',
		description: 'Editorial storefront template',
		compatibleRendererVersions: ['1.8.0'],
		routes: [{ path: '/', pageType: 'home', required: true }],
		allowedBlockTypes: ['hero', 'collection'],
		blockVariants: { hero: ['v1', 'v2'] },
		requiredFields: ['name'],
		capabilities: ['catalog'],
		themePresets: [{ id: 'clean', label: 'Clean', mode: 'light', style: 'hiai', palette: 'mint-canon', font: 'hiai' }],
		initialSettings: { market: 'eu' },
	};

	test('accepts valid data-only manifest', () => {
		expect(assertSafeTemplateManifest(base).id).toBe('storefront-v1');
	});

	test('rejects function and script strings', () => {
		expect(() => assertSafeTemplateManifest({ ...base, initialSettings: { fn: () => 1 } })).toThrow(SdkError);
		expect(() =>
			assertSafeTemplateManifest({ ...base, description: '<script>alert(1)</script>' }),
		).toThrow(SdkError);
		expect(() =>
			assertSafeTemplateManifest({ ...base, description: 'javascript:void(0)' }),
		).toThrow(SdkError);
	});
});

describe('studio duplication & idempotency', () => {
	test('strips forbidden tenant/secret/product/domain fields on duplicate', () => {
		const clean = sanitizeDuplicatedSiteConfig({
			templateId: 'storefront-v1',
			templateVersion: '1.0.0',
			blockOrder: ['hero', 'grid'],
			blockVariants: { hero: 'editorial' },
			displaySettings: { columns: 3, apiKeys: ['leak'], affiliateIds: ['aff-1'] },
			domains: ['secret.example.com'],
			products: [{ id: '1' }],
			pages: [{ slug: 'home', title: 'Home', blockTypes: ['hero'], products: ['leak'] }],
		});
		expect(clean.displaySettings).toEqual({ columns: 3 });
		expect((clean as Record<string, unknown>).domains).toBeUndefined();
		expect((clean as Record<string, unknown>).products).toBeUndefined();
	});

	test('idempotency replays identical payload and rejects mismatched payload with 409', () => {
		const store = new InMemoryIdempotencyStore<{ ok: boolean }>();
		const first = store.execute('op-key-123', { a: 1, b: 2 }, () => ({ ok: true }));
		expect(first.replayed).toBe(false);
		const replay = store.execute('op-key-123', { b: 2, a: 1 }, () => ({ ok: false }));
		expect(replay.replayed).toBe(true);
		expect(replay.response.ok).toBe(true);
		expect(() => store.execute('op-key-123', { a: 99 }, () => ({ ok: false }))).toThrow(SdkError);
	});
});

describe('domains sanitization', () => {
	test('strips provider secrets and RFC1918 IPs', () => {
		const state = sanitizeDomainVerification({
			domain: 'shop.example.com',
			siteId: '007',
			projectId: 'proj-1',
			status: 'in_progress',
			providerSecret: 'super-secret',
			internalIp: '10.0.0.5',
			stages: {
				ownership: { status: 'verified' },
				dns: { status: 'verified' },
				route: { status: 'pending' },
				tls: { status: 'pending' },
				project_check: { status: 'pending' },
			},
			retryable: true,
			checkedAt: '2026-12-26T12:00:00.000Z',
			operationId: 'op-dom-1',
			suggestedDnsRecords: [
				{ type: 'TXT', host: '_verify', value: 'tok123', purpose: 'ownership' },
				{ type: 'A', host: '@', value: '192.168.1.5', purpose: 'root' },
			],
		});
		expect((state as Record<string, unknown>).providerSecret).toBeUndefined();
		expect(state.suggestedDnsRecords).toHaveLength(1);
	});
});

describe('prefs sync & validation', () => {
	test('parses legacy unknown values safely and rejects incompatible publish config with path', () => {
		const legacy = parseLegacyThemePrefsSafe({ mode: 'light', style: 'ancient-style', palette: 'mint-canon' });
		expect(legacy.prefs.mode).toBe('light');
		expect(legacy.prefs.style).toBeUndefined();
		expect(legacy.warnings.length).toBe(1);

		const pub = validatePublishThemeConfig({ mode: 'light', style: 'invalid', palette: 'mint-canon', font: 'hiai', density: 'default', emojiSet: 'native' });
		expect(pub.ok).toBe(false);
		if (!pub.ok) expect(pub.issues[0]?.path).toBe('style');
	});

	test('merges brand defaults with visitor overrides without clobbering brand style', () => {
		const merged = mergeBrandAndVisitorPrefs(
			{
				mode: 'light',
				style: 'chamfer',
				palette: 'mint-canon',
				font: 'hiai',
				density: 'default',
				emojiSet: 'native',
				scrollbar: 'default',
				width: 'standard',
				radius: 'balanced',
				motion: 'full',
				componentVariant: 'v2',
			},
			{ mode: 'dark', motion: 'reduced' },
		);
		expect(merged.mode).toBe('dark');
		expect(merged.style).toBe('chamfer');
		expect(merged.motion).toBe('reduced');
	});

	test('matches hiai-ui THEME_STYLES when sibling repo is present', () => {
		const here = dirname(fileURLToPath(import.meta.url));
		const uiPalettesPath = resolve(here, '../../../hiai-ui/src/theme/palettes.ts');
		if (!existsSync(uiPalettesPath)) return;
		const src = readFileSync(uiPalettesPath, 'utf8');
		for (const styleId of THEME_STYLES) {
			expect(src).toContain(`id: '${styleId}'`);
		}
		expect([...SDK_COMPATIBILITY_MATRIX.supportedThemeStyles]).toEqual([...THEME_STYLES]);
	});
});

describe('storefront webs-store/1', () => {
	test('distinguishes null unknown price from 0 free and handles markets strictly', () => {
		expect(formatMinorMoney(null)).toBe('Price unavailable');
		expect(formatMinorMoney({ amountMinor: 0, currency: 'EUR' })).toBe('Free');
		expect(formatMinorMoney({ amountMinor: 6800, currency: 'EUR' }, 'en-IE')).toContain('68');
		expect(adaptLegacyRegionToMarket('US')).toBe('us');
		expect(adaptLegacyRegionToMarket('UK')).toBe('gb');
		expect(parseStorefrontMarket('br')).toBe('br');
		expect(parseStorefrontMarket('jp')).toBe('jp');
		expect(() => parseStorefrontMarket('invalid-market!')).toThrow(SdkError);
		expect(() => parseStorefrontMarket('')).toThrow(SdkError);
		expect(() => adaptLegacyRegionToMarket('99')).toThrow(SdkError);
	});

	test('detects hotspot verification needed after image version bump', () => {
		expect(
			collectionNeedsHotspotVerification({
				image: { url: 'a', version: 2 },
				hotspotsVerifiedVersion: 1,
				items: [{ productId: 'p1', productCode: '101', variantId: null, hotspot: { x: 0.5, y: 0.5 } }],
			}),
		).toBe(true);
	});

	test('strict offer redirect schema rejects client-supplied url', () => {
		expect(OfferRedirectRequestSchema.safeParse({ bindingId: 'b1', offerId: 'o1', url: 'https://evil.example' }).success).toBe(false);
	});
});

describe('directory & travel inquiry', () => {
	test('handles rolling, unknown, closed, and expired resource statuses', () => {
		const now = new Date('2026-12-26T00:00:00.000Z');
		expect(canApplyToResource({ intakeStatus: 'rolling', deadlineAt: null }, now)).toBe(true);
		expect(canApplyToResource({ intakeStatus: 'unknown', deadlineAt: null }, now)).toBe(false);
		expect(canApplyToResource({ intakeStatus: 'closed', deadlineAt: '2027-01-01' }, now)).toBe(false);
		expect(canApplyToResource({ intakeStatus: 'open', deadlineAt: '2026-01-01' }, now)).toBe(false);
	});

	test('rejects browser CRM routing fields and accepts phone-only tour inquiry', () => {
		expect(() =>
			validateBrowserTourInquiry({
				tourId: 't1',
				tourTitle: 'Coast',
				name: 'Ana',
				phone: '+351000',
				projectId: 'spoof',
			}),
		).toThrow(SdkError);

		const ok = validateBrowserTourInquiry({
			tourId: 't1',
			tourTitle: 'Coast',
			name: 'Ana',
			phone: '+351000',
		});
		expect(ok.email).toBeUndefined();
		expect(ok.marketingConsent).toBe(false);

		const receipt = TourInquiryReceiptSchema.parse({
			eventId: WEBS_SHARED_DATASET.duplicateTourEventId,
			accepted: true,
			status: 'delivered',
			name: 'should be stripped',
		});
		expect((receipt as Record<string, unknown>).name).toBeUndefined();
	});

	test('list query parse/serialize and empty result helper', () => {
		const q = parseListQuery('?q=kettle&page=2&limit=10&sort=newest&lang=en,pt', ['lang']);
		expect(q.q).toBe('kettle');
		expect(q.page).toBe(2);
		expect(serializeListQuery(q)).toContain('lang=en%2Cpt');
		const empty = createEmptyListResult(q);
		expect(empty.items).toEqual([]);
		expect(empty.pagination.hasPrev).toBe(true);
	});
});

describe('clients & mock webs adapter', () => {
	test('http client enforces allowedOrigins and abort cancellation', async () => {
		const http = createHttpClient({
			apiBase: 'https://api.example.com',
			allowedOrigins: ['https://api.example.com'],
			fetch: createMockWebsFetch(),
		});
		await expect(http.request('https://evil.example.com/x')).rejects.toThrow(SdkError);
		const ac = new AbortController();
		ac.abort();
		await expect(http.request('/api/sites/007', { signal: ac.signal })).rejects.toThrow(SdkError);
	});

	test('admin client supports HS256 token signer (<=60s), ETag 304, 410 OFFER_DISABLED, and Admin receipts', async () => {
		const token = signWebsServiceToken({
			secret: 'fixture-signing-key-0123456789abcdef',
			siteId: '007',
			scope: ['webs:bindings', 'webs:catalog', 'webs:requests'],
			actor: 'user-1',
			ttlSeconds: 60,
			nowSeconds: 1700000000,
		});
		const claims = JSON.parse(Buffer.from(token.split('.')[1]!, 'base64url').toString('utf8'));
		expect(claims.iss).toBe('urn:webs:api');
		expect(claims.aud).toBe('urn:hiai:admin');
		expect(claims.exp - claims.iat).toBe(60);
		expect(claims.siteId).toBe('007');
		expect(() =>
			signWebsServiceToken({
				secret: 'fixture-signing-key-0123456789abcdef',
				siteId: '007',
				scope: ['webs:catalog'],
				ttlSeconds: 61,
			}),
		).toThrow(SdkError);

		const mockFetch = createMockWebsFetch();
		const admin = createAdminIntegrationClient({
			apiBase: 'https://admin.example.com',
			tokenSigner: {
				secret: 'fixture-signing-key-0123456789abcdef',
				siteId: '007',
				scope: ['webs:bindings', 'webs:catalog', 'webs:requests'],
			},
			fetch: mockFetch,
		});

		const first = await admin.getCatalog({ bindingId: 'bind-atelier-007', market: 'eu' });
		expect(first.notModified).toBe(false);
		if (!first.notModified) {
			expect(first.catalog.products[0].code).toBe('101');
			const second = await admin.getCatalog({
				bindingId: 'bind-atelier-007',
				market: 'eu',
				etag: first.etag,
			});
			expect(second.notModified).toBe(true);
		}

		await expect(
			admin.resolveOffer({ bindingId: 'bind-atelier-007', offerId: 'offer-a-disabled' }),
		).rejects.toThrow(SdkError);

		const receipt = await admin.getTourRequestReceipt({
			bindingId: 'bind-atelier-007',
			eventId: WEBS_SHARED_DATASET.duplicateTourEventId,
		});
		expect(receipt.status).toBe('accepted');
		expect(receipt.kind).toBe('tour_requested');

		const webs = createWebsClient({
			apiBase: 'https://api.example.com',
			siteSlug: 'atelier-nord',
			siteId: '007',
			apiMode: 'studio',
			fetch: mockFetch,
		});
		expect(webs.siteId).toBe('007');
		expect(webs.sitesApiPrefix).toBe('/api/sites');
	});

	test('mock adapter enforces guest 403 and draft revision conflict', async () => {
		const guestFetch = createMockWebsFetch({ asGuest: true });
		const guestRes = await guestFetch('https://api.example.com/api/sites/007');
		expect(guestRes.status).toBe(403);

		const mockFetch = createMockWebsFetch();
		const conflictRes = await mockFetch('https://api.example.com/api/sites/007/draft', {
			method: 'PUT',
			body: JSON.stringify({ expectedRevision: 1, idempotencyKey: 'key-conflict-1' }),
		});
		expect(conflictRes.status).toBe(409);

		const okRes = await mockFetch('https://api.example.com/api/sites/007/draft', {
			method: 'PUT',
			body: JSON.stringify({ expectedRevision: 3, idempotencyKey: 'key-save-ok-1' }),
		});
		expect(okRes.status).toBe(200);
	});
});
