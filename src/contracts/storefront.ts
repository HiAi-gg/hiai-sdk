/**
 * `webs-store/1` Storefront, Markets, Minor-Unit Money, Hotspots, and Offer Resolution contracts.
 * Strictly aligned with HiAi Admin `webs-store/1`:
 * - `market` is decoupled from `language` (`eu`, `gb`, `ca`, `us`, `br`)
 * - Money uses whole minor units (`price: null` = unknown, `amountMinor: 0` = free)
 * - Hotspots use normalized `0..1` coordinates anchored to image `version`
 * - Offer redirect requests carry `offerId` only (server resolves destination URL)
 */
import { z } from 'zod';
import { SdkError } from './errors';

export const STOREFRONT_CONTRACT_VERSION = 'webs-store/1' as const;

export const STOREFRONT_MARKETS = ['eu', 'gb', 'ca', 'us', 'br'] as const;
/** Accepts any lowercase 2..8-char market code matching HiAi Admin `marketCode`. */
export const StorefrontMarketSchema = z.string().regex(/^[a-z]{2,8}$/, 'Invalid market code');
export type StorefrontMarket = string;
export type KnownStorefrontMarket = (typeof STOREFRONT_MARKETS)[number];

export const STOREFRONT_MARKET_DEFAULT_CURRENCIES: Record<KnownStorefrontMarket, string> = {
	eu: 'EUR',
	gb: 'GBP',
	ca: 'CAD',
	us: 'USD',
	br: 'BRL',
};

/**
 * Strictly validates a storefront market code.
 * Throws `SdkError('validation', 'VALIDATION_FAILED')` on unknown/invalid input —
 * NEVER silently falls back to `'eu'`.
 */
export function parseStorefrontMarket(raw: string | null | undefined): StorefrontMarket {
	const v = String(raw ?? '').trim().toLowerCase();
	if (!v || !/^[a-z]{2,8}$/.test(v)) {
		throw new SdkError({
			code: 'validation',
			apiCode: 'VALIDATION_FAILED',
			status: 422,
			message: `Invalid or missing storefront market code: ${String(raw ?? '')}`,
			issues: [{ path: 'market', message: 'Expected lowercase 2-8 letter market code (e.g. eu, gb, ca, us, br)' }],
		});
	}
	return v;
}

/** Adapts legacy `EU` / `US` / `UK` region codes into storefront market IDs; throws on unknown codes. */
export function adaptLegacyRegionToMarket(region: string | null | undefined): StorefrontMarket {
	const v = String(region ?? '').trim().toLowerCase();
	if (v === 'uk') return 'gb';
	return parseStorefrontMarket(v);
}

export const MinorMoneySchema = z.object({
	amountMinor: z.number().int().nonnegative(),
	currency: z.string().length(3),
});

export type MinorMoney = z.infer<typeof MinorMoneySchema>;

/**
 * Formats integer minor-unit money while cleanly distinguishing
 * `null`/`undefined` (unknown price) from `0` (free).
 */
export function formatMinorMoney(
	price: MinorMoney | null | undefined,
	locale = 'en-IE',
	opts?: { unknownLabel?: string; freeLabel?: string },
): string {
	if (price == null) return opts?.unknownLabel ?? 'Price unavailable';
	if (price.amountMinor === 0) return opts?.freeLabel ?? 'Free';
	const currency = price.currency.toUpperCase();
	const divisor = currency === 'JPY' || currency === 'KRW' ? 1 : 100;
	const major = price.amountMinor / divisor;
	try {
		return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(major);
	} catch {
		return `${currency} ${major.toFixed(divisor === 1 ? 0 : 2)}`;
	}
}

export const HotspotCoordsSchema = z.object({
	x: z.number().min(0).max(1),
	y: z.number().min(0).max(1),
});

export type HotspotCoords = z.infer<typeof HotspotCoordsSchema>;

export const StorefrontMediaSchema = z.object({
	url: z.string().min(1),
	version: z.number().int().positive(),
	alt: z.string().optional(),
	width: z.number().int().positive().optional(),
	height: z.number().int().positive().optional(),
});

export type StorefrontMedia = z.infer<typeof StorefrontMediaSchema>;

export const StorefrontOfferSchema = z.object({
	id: z.string().min(1),
	variantId: z.string().nullable(),
	network: z.string().min(1),
	merchant: z.string().min(1),
	validUntil: z.string().nullable(),
	active: z.boolean().optional(),
	availability: z.enum(['active', 'disabled', 'expired', 'unavailable']).optional(),
});

export type StorefrontOffer = z.infer<typeof StorefrontOfferSchema>;

export const StorefrontVariantSchema = z.object({
	id: z.string().min(1),
	sku: z.string().optional(),
	name: z.string().nullable(),
	priceMinor: z.number().int().nonnegative().nullable(),
	attributes: z.record(z.string(), z.string()).default({}),
});

export type StorefrontVariant = z.infer<typeof StorefrontVariantSchema>;

export const StorefrontLocalizedContentSchema = z
	.object({
		title: z.string().min(1).optional(),
		subtitle: z.string().optional(),
		description: z.string().optional(),
	})
	.passthrough();

export type StorefrontLocalizedContent = z.infer<typeof StorefrontLocalizedContentSchema>;

export const StorefrontProductSchema = z.object({
	id: z.string().min(1),
	code: z.string().min(1),
	slug: z.string().min(1),
	images: z.array(z.union([z.string().min(1), StorefrontMediaSchema])).default([]),
	categories: z.array(z.object({ slug: z.string().min(1), name: z.string().min(1) })).default([]),
	variants: z.array(StorefrontVariantSchema).default([]),
	content: z.record(z.string(), StorefrontLocalizedContentSchema),
	price: MinorMoneySchema.nullable(),
	pinned: z.boolean().default(false),
	offers: z.array(StorefrontOfferSchema).default([]),
});

export type StorefrontProduct = z.infer<typeof StorefrontProductSchema>;

export const StorefrontCollectionItemSchema = z.object({
	productId: z.string().min(1),
	productCode: z.string().min(1),
	variantId: z.string().nullable(),
	hotspot: HotspotCoordsSchema.nullable(),
	note: z.record(z.string(), z.string()).optional(),
});

export type StorefrontCollectionItem = z.infer<typeof StorefrontCollectionItemSchema>;

export const StorefrontCollectionSchema = z.object({
	id: z.string().min(1),
	slug: z.string().min(1),
	code: z.string().min(1),
	image: StorefrontMediaSchema.nullable(),
	hotspotsVerifiedVersion: z.number().int().positive().optional(),
	content: z.record(z.string(), StorefrontLocalizedContentSchema),
	pinned: z.boolean().default(false),
	items: z.array(StorefrontCollectionItemSchema).default([]),
});

export type StorefrontCollection = z.infer<typeof StorefrontCollectionSchema>;

export const StorefrontCatalogSnapshotSchema = z.object({
	contract: z.literal(STOREFRONT_CONTRACT_VERSION),
	storeId: z.string().min(1),
	market: StorefrontMarketSchema,
	revision: z.union([z.number().int().nonnegative(), z.literal('draft')]),
	publishedAt: z.string().nullable(),
	products: z.array(StorefrontProductSchema),
	collections: z.array(StorefrontCollectionSchema),
});

export type StorefrontCatalogSnapshot = z.infer<typeof StorefrontCatalogSnapshotSchema>;

/** Exact receipt shape returned by `GET /api/integrations/webs/v1/bindings/:id/requests/:eventId` (zero PII). */
export const AdminRequestReceiptSchema = z.object({
	eventId: z.string().min(1),
	kind: z.string().min(1),
	status: z.enum(['accepted', 'quarantined']),
	reason: z.string().nullable(),
	occurredAt: z.string().min(1),
	receivedAt: z.string().min(1),
});

export type AdminRequestReceipt = z.infer<typeof AdminRequestReceiptSchema>;

/**
 * Strict request schema for offer redirect resolution.
 * Uses `.strict()` so callers cannot pass a destination `url` from the client.
 */
export const OfferRedirectRequestSchema = z
	.object({
		bindingId: z.string().min(1),
		offerId: z.string().min(1),
		country: z.string().length(2).optional(),
	})
	.strict();

export type OfferRedirectRequest = z.infer<typeof OfferRedirectRequestSchema>;

export const OfferRedirectResponseSchema = z.object({
	url: z.string().min(1),
	merchant: z.string().min(1),
	network: z.string().min(1),
	attributionRef: z.string().min(1),
});

export type OfferRedirectResponse = z.infer<typeof OfferRedirectResponseSchema>;

/**
 * Returns true if the collection photo has been replaced (or never verified)
 * relative to its hotspot coordinates.
 */
export function collectionNeedsHotspotVerification(
	col: Pick<StorefrontCollection, 'image' | 'hotspotsVerifiedVersion' | 'items'>,
): boolean {
	if (!col.image || col.items.length === 0) return false;
	return col.hotspotsVerifiedVersion !== col.image.version;
}
