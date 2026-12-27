/**
 * Mock/test adapter covering:
 * - Legacy `/api/v1/sites/*`
 * - Studio `/api/sites/*` (with optimistic concurrency revision conflict + idempotency)
 * - Admin integration `/api/integrations/webs/v1/*` (ETag 304, 410 OFFER_DISABLED, receipts)
 * - Guest unauthorized (`403`) isolation checks
 */
import sharedDataset from '../fixtures/webs-shared-dataset.json';
export declare const WEBS_SHARED_DATASET: {
    description: string;
    owner: {
        id: string;
        name: string;
    };
    guestUser: {
        id: string;
        role: string;
        allowedSiteIds: never[];
    };
    projects: {
        projectId: string;
        siteId: string;
        siteSlug: string;
        environment: string;
        tenantId: string;
        storeId: string;
        bindingId: string;
        status: string;
        revision: number;
        updatedAt: string;
    }[];
    catalogs: {
        "bind-atelier-007": {
            contract: string;
            storeId: string;
            market: string;
            revision: number;
            publishedAt: string;
            products: {
                id: string;
                code: string;
                slug: string;
                images: {
                    url: string;
                    version: number;
                    alt: string;
                }[];
                categories: {
                    slug: string;
                    name: string;
                }[];
                variants: ({
                    id: string;
                    sku: string;
                    name: string;
                    priceMinor: number;
                    attributes: {
                        color: string;
                    };
                } | {
                    id: string;
                    sku: string;
                    name: string;
                    priceMinor: null;
                    attributes: {
                        color: string;
                    };
                })[];
                content: {
                    en: {
                        title: string;
                        subtitle: string;
                    };
                    pt: {
                        title: string;
                        subtitle: string;
                    };
                };
                price: {
                    amountMinor: number;
                    currency: string;
                };
                pinned: boolean;
                offers: ({
                    id: string;
                    variantId: string;
                    network: string;
                    merchant: string;
                    validUntil: null;
                    availability: string;
                } | {
                    id: string;
                    variantId: string;
                    network: string;
                    merchant: string;
                    validUntil: string;
                    availability: string;
                })[];
            }[];
            collections: {
                id: string;
                slug: string;
                code: string;
                image: {
                    url: string;
                    version: number;
                    alt: string;
                };
                hotspotsVerifiedVersion: number;
                content: {
                    en: {
                        title: string;
                    };
                };
                pinned: boolean;
                items: {
                    productId: string;
                    productCode: string;
                    variantId: string;
                    hotspot: {
                        x: number;
                        y: number;
                    };
                    note: {
                        en: string;
                    };
                }[];
            }[];
        };
        "bind-meridian-uuid": {
            contract: string;
            storeId: string;
            market: string;
            revision: number;
            publishedAt: string;
            products: {
                id: string;
                code: string;
                slug: string;
                images: {
                    url: string;
                    version: number;
                    alt: string;
                }[];
                categories: {
                    slug: string;
                    name: string;
                }[];
                variants: {
                    id: string;
                    sku: string;
                    name: string;
                    priceMinor: number;
                    attributes: {
                        color: string;
                    };
                }[];
                content: {
                    en: {
                        title: string;
                        subtitle: string;
                    };
                };
                price: {
                    amountMinor: number;
                    currency: string;
                };
                pinned: boolean;
                offers: {
                    id: string;
                    variantId: string;
                    network: string;
                    merchant: string;
                    validUntil: null;
                    availability: string;
                }[];
            }[];
            collections: never[];
        };
    };
    offers: {
        "offer-a-active": {
            status: number;
            url: string;
            merchant: string;
            network: string;
            attributionRef: string;
        };
        "offer-a-disabled": {
            status: number;
            error: string;
        };
        "offer-m-active": {
            status: number;
            url: string;
            merchant: string;
            network: string;
            attributionRef: string;
        };
    };
    duplicateTourEventId: string;
    tourReceipts: {
        tour_evt_20261226_dup001: {
            eventId: string;
            kind: string;
            status: string;
            reason: null;
            occurredAt: string;
            receivedAt: string;
        };
    };
    discover: {
        id: string;
        slug: string;
        kind: string;
        curationStatus: string;
        isOwnProject: boolean;
        title: string;
        originalUrl: string;
        reviewedAt: string;
        editorBadge: string;
        summary: string;
        coverImage: string;
        screenshots: {
            device: string;
            url: string;
            alt: string;
            caption: string;
        }[];
        tags: string[];
    }[];
    directory: {
        businesses: {
            id: string;
            slug: string;
            name: string;
            category: string;
            country: string;
            region: string;
            city: string;
            languages: string[];
            contacts: {
                phone: string;
                website: string;
            };
            verifiedAt: string;
            status: string;
        }[];
        resources: ({
            id: string;
            slug: string;
            title: string;
            resourceType: string;
            terms: string;
            region: string;
            benefitLabel: string;
            deadlineAt: null;
            intakeStatus: string;
            sourceName: string;
            sourceUrl: string;
            applyUrl: string;
            verifiedAt: string;
        } | {
            id: string;
            slug: string;
            title: string;
            resourceType: string;
            terms: string;
            region: string;
            deadlineAt: null;
            intakeStatus: string;
            sourceName: string;
            sourceUrl: string;
            verifiedAt: string;
            benefitLabel?: undefined;
            applyUrl?: undefined;
        })[];
    };
    tours: {
        id: string;
        slug: string;
        title: string;
        destination: string;
        durationDays: number;
        priceFrom: {
            amountMinor: number;
            currency: string;
        };
        priceMode: string;
        dates: string[];
        inclusions: string[];
        exclusions: string[];
        itinerary: {
            day: number;
            title: string;
            summary: string;
        }[];
        gallery: {
            url: string;
            version: number;
            alt: string;
        }[];
    }[];
};
export interface MockWebsFetchOptions {
    dataset?: typeof sharedDataset;
    /** Simulate a guest with no access to sites/bindings. */
    asGuest?: boolean;
}
export declare function createMockWebsFetch(opts?: MockWebsFetchOptions): typeof fetch;
