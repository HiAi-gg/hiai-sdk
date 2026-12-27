/**
 * `webs-store/1` Storefront, Markets, Minor-Unit Money, Hotspots, and Offer Resolution contracts.
 * Strictly aligned with HiAi Admin `webs-store/1`:
 * - `market` is decoupled from `language` (`eu`, `gb`, `ca`, `us`, `br`)
 * - Money uses whole minor units (`price: null` = unknown, `amountMinor: 0` = free)
 * - Hotspots use normalized `0..1` coordinates anchored to image `version`
 * - Offer redirect requests carry `offerId` only (server resolves destination URL)
 */
import { z } from 'zod';
export declare const STOREFRONT_CONTRACT_VERSION: "webs-store/1";
export declare const STOREFRONT_MARKETS: readonly ["eu", "gb", "ca", "us", "br"];
/** Accepts any lowercase 2..8-char market code matching HiAi Admin `marketCode`. */
export declare const StorefrontMarketSchema: z.ZodString;
export type StorefrontMarket = string;
export type KnownStorefrontMarket = (typeof STOREFRONT_MARKETS)[number];
export declare const STOREFRONT_MARKET_DEFAULT_CURRENCIES: Record<KnownStorefrontMarket, string>;
/**
 * Strictly validates a storefront market code.
 * Throws `SdkError('validation', 'VALIDATION_FAILED')` on unknown/invalid input —
 * NEVER silently falls back to `'eu'`.
 */
export declare function parseStorefrontMarket(raw: string | null | undefined): StorefrontMarket;
/** Adapts legacy `EU` / `US` / `UK` region codes into storefront market IDs; throws on unknown codes. */
export declare function adaptLegacyRegionToMarket(region: string | null | undefined): StorefrontMarket;
export declare const MinorMoneySchema: z.ZodObject<{
    amountMinor: z.ZodNumber;
    currency: z.ZodString;
}, z.core.$strip>;
export type MinorMoney = z.infer<typeof MinorMoneySchema>;
/**
 * Formats integer minor-unit money while cleanly distinguishing
 * `null`/`undefined` (unknown price) from `0` (free).
 */
export declare function formatMinorMoney(price: MinorMoney | null | undefined, locale?: string, opts?: {
    unknownLabel?: string;
    freeLabel?: string;
}): string;
export declare const HotspotCoordsSchema: z.ZodObject<{
    x: z.ZodNumber;
    y: z.ZodNumber;
}, z.core.$strip>;
export type HotspotCoords = z.infer<typeof HotspotCoordsSchema>;
export declare const StorefrontMediaSchema: z.ZodObject<{
    url: z.ZodString;
    version: z.ZodNumber;
    alt: z.ZodOptional<z.ZodString>;
    width: z.ZodOptional<z.ZodNumber>;
    height: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export type StorefrontMedia = z.infer<typeof StorefrontMediaSchema>;
export declare const StorefrontOfferSchema: z.ZodObject<{
    id: z.ZodString;
    variantId: z.ZodNullable<z.ZodString>;
    network: z.ZodString;
    merchant: z.ZodString;
    validUntil: z.ZodNullable<z.ZodString>;
    active: z.ZodOptional<z.ZodBoolean>;
    availability: z.ZodOptional<z.ZodEnum<{
        unavailable: "unavailable";
        expired: "expired";
        active: "active";
        disabled: "disabled";
    }>>;
}, z.core.$strip>;
export type StorefrontOffer = z.infer<typeof StorefrontOfferSchema>;
export declare const StorefrontVariantSchema: z.ZodObject<{
    id: z.ZodString;
    sku: z.ZodOptional<z.ZodString>;
    name: z.ZodNullable<z.ZodString>;
    priceMinor: z.ZodNullable<z.ZodNumber>;
    attributes: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
}, z.core.$strip>;
export type StorefrontVariant = z.infer<typeof StorefrontVariantSchema>;
export declare const StorefrontLocalizedContentSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    subtitle: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
}, z.core.$loose>;
export type StorefrontLocalizedContent = z.infer<typeof StorefrontLocalizedContentSchema>;
export declare const StorefrontProductSchema: z.ZodObject<{
    id: z.ZodString;
    code: z.ZodString;
    slug: z.ZodString;
    images: z.ZodDefault<z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
        url: z.ZodString;
        version: z.ZodNumber;
        alt: z.ZodOptional<z.ZodString>;
        width: z.ZodOptional<z.ZodNumber>;
        height: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>]>>>;
    categories: z.ZodDefault<z.ZodArray<z.ZodObject<{
        slug: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>>>;
    variants: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        sku: z.ZodOptional<z.ZodString>;
        name: z.ZodNullable<z.ZodString>;
        priceMinor: z.ZodNullable<z.ZodNumber>;
        attributes: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strip>>>;
    content: z.ZodRecord<z.ZodString, z.ZodObject<{
        title: z.ZodOptional<z.ZodString>;
        subtitle: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
    }, z.core.$loose>>;
    price: z.ZodNullable<z.ZodObject<{
        amountMinor: z.ZodNumber;
        currency: z.ZodString;
    }, z.core.$strip>>;
    pinned: z.ZodDefault<z.ZodBoolean>;
    offers: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        variantId: z.ZodNullable<z.ZodString>;
        network: z.ZodString;
        merchant: z.ZodString;
        validUntil: z.ZodNullable<z.ZodString>;
        active: z.ZodOptional<z.ZodBoolean>;
        availability: z.ZodOptional<z.ZodEnum<{
            unavailable: "unavailable";
            expired: "expired";
            active: "active";
            disabled: "disabled";
        }>>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export type StorefrontProduct = z.infer<typeof StorefrontProductSchema>;
export declare const StorefrontCollectionItemSchema: z.ZodObject<{
    productId: z.ZodString;
    productCode: z.ZodString;
    variantId: z.ZodNullable<z.ZodString>;
    hotspot: z.ZodNullable<z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
    }, z.core.$strip>>;
    note: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, z.core.$strip>;
export type StorefrontCollectionItem = z.infer<typeof StorefrontCollectionItemSchema>;
export declare const StorefrontCollectionSchema: z.ZodObject<{
    id: z.ZodString;
    slug: z.ZodString;
    code: z.ZodString;
    image: z.ZodNullable<z.ZodObject<{
        url: z.ZodString;
        version: z.ZodNumber;
        alt: z.ZodOptional<z.ZodString>;
        width: z.ZodOptional<z.ZodNumber>;
        height: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>;
    hotspotsVerifiedVersion: z.ZodOptional<z.ZodNumber>;
    content: z.ZodRecord<z.ZodString, z.ZodObject<{
        title: z.ZodOptional<z.ZodString>;
        subtitle: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
    }, z.core.$loose>>;
    pinned: z.ZodDefault<z.ZodBoolean>;
    items: z.ZodDefault<z.ZodArray<z.ZodObject<{
        productId: z.ZodString;
        productCode: z.ZodString;
        variantId: z.ZodNullable<z.ZodString>;
        hotspot: z.ZodNullable<z.ZodObject<{
            x: z.ZodNumber;
            y: z.ZodNumber;
        }, z.core.$strip>>;
        note: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export type StorefrontCollection = z.infer<typeof StorefrontCollectionSchema>;
export declare const StorefrontCatalogSnapshotSchema: z.ZodObject<{
    contract: z.ZodLiteral<"webs-store/1">;
    storeId: z.ZodString;
    market: z.ZodString;
    revision: z.ZodUnion<readonly [z.ZodNumber, z.ZodLiteral<"draft">]>;
    publishedAt: z.ZodNullable<z.ZodString>;
    products: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        slug: z.ZodString;
        images: z.ZodDefault<z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
            url: z.ZodString;
            version: z.ZodNumber;
            alt: z.ZodOptional<z.ZodString>;
            width: z.ZodOptional<z.ZodNumber>;
            height: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strip>]>>>;
        categories: z.ZodDefault<z.ZodArray<z.ZodObject<{
            slug: z.ZodString;
            name: z.ZodString;
        }, z.core.$strip>>>;
        variants: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            sku: z.ZodOptional<z.ZodString>;
            name: z.ZodNullable<z.ZodString>;
            priceMinor: z.ZodNullable<z.ZodNumber>;
            attributes: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
        }, z.core.$strip>>>;
        content: z.ZodRecord<z.ZodString, z.ZodObject<{
            title: z.ZodOptional<z.ZodString>;
            subtitle: z.ZodOptional<z.ZodString>;
            description: z.ZodOptional<z.ZodString>;
        }, z.core.$loose>>;
        price: z.ZodNullable<z.ZodObject<{
            amountMinor: z.ZodNumber;
            currency: z.ZodString;
        }, z.core.$strip>>;
        pinned: z.ZodDefault<z.ZodBoolean>;
        offers: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            variantId: z.ZodNullable<z.ZodString>;
            network: z.ZodString;
            merchant: z.ZodString;
            validUntil: z.ZodNullable<z.ZodString>;
            active: z.ZodOptional<z.ZodBoolean>;
            availability: z.ZodOptional<z.ZodEnum<{
                unavailable: "unavailable";
                expired: "expired";
                active: "active";
                disabled: "disabled";
            }>>;
        }, z.core.$strip>>>;
    }, z.core.$strip>>;
    collections: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        slug: z.ZodString;
        code: z.ZodString;
        image: z.ZodNullable<z.ZodObject<{
            url: z.ZodString;
            version: z.ZodNumber;
            alt: z.ZodOptional<z.ZodString>;
            width: z.ZodOptional<z.ZodNumber>;
            height: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strip>>;
        hotspotsVerifiedVersion: z.ZodOptional<z.ZodNumber>;
        content: z.ZodRecord<z.ZodString, z.ZodObject<{
            title: z.ZodOptional<z.ZodString>;
            subtitle: z.ZodOptional<z.ZodString>;
            description: z.ZodOptional<z.ZodString>;
        }, z.core.$loose>>;
        pinned: z.ZodDefault<z.ZodBoolean>;
        items: z.ZodDefault<z.ZodArray<z.ZodObject<{
            productId: z.ZodString;
            productCode: z.ZodString;
            variantId: z.ZodNullable<z.ZodString>;
            hotspot: z.ZodNullable<z.ZodObject<{
                x: z.ZodNumber;
                y: z.ZodNumber;
            }, z.core.$strip>>;
            note: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        }, z.core.$strip>>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type StorefrontCatalogSnapshot = z.infer<typeof StorefrontCatalogSnapshotSchema>;
/** Exact receipt shape returned by `GET /api/integrations/webs/v1/bindings/:id/requests/:eventId` (zero PII). */
export declare const AdminRequestReceiptSchema: z.ZodObject<{
    eventId: z.ZodString;
    kind: z.ZodString;
    status: z.ZodEnum<{
        accepted: "accepted";
        quarantined: "quarantined";
    }>;
    reason: z.ZodNullable<z.ZodString>;
    occurredAt: z.ZodString;
    receivedAt: z.ZodString;
}, z.core.$strip>;
export type AdminRequestReceipt = z.infer<typeof AdminRequestReceiptSchema>;
/**
 * Strict request schema for offer redirect resolution.
 * Uses `.strict()` so callers cannot pass a destination `url` from the client.
 */
export declare const OfferRedirectRequestSchema: z.ZodObject<{
    bindingId: z.ZodString;
    offerId: z.ZodString;
    country: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
export type OfferRedirectRequest = z.infer<typeof OfferRedirectRequestSchema>;
export declare const OfferRedirectResponseSchema: z.ZodObject<{
    url: z.ZodString;
    merchant: z.ZodString;
    network: z.ZodString;
    attributionRef: z.ZodString;
}, z.core.$strip>;
export type OfferRedirectResponse = z.infer<typeof OfferRedirectResponseSchema>;
/**
 * Returns true if the collection photo has been replaced (or never verified)
 * relative to its hotspot coordinates.
 */
export declare function collectionNeedsHotspotVerification(col: Pick<StorefrontCollection, 'image' | 'hotspotsVerifiedVersion' | 'items'>): boolean;
