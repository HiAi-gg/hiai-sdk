export interface SeoMeta {
    title: string;
    description?: string;
    canonical?: string;
    ogImage?: string;
    ogType?: string;
    locale?: string;
    siteName?: string;
}
/** Prefer a public site domain; never emit LAN/localhost in canonical/OG URLs. */
export declare function resolveCanonicalHost(input: {
    siteDomain?: string | null;
    requestHost?: string | null;
    fallback?: string;
}): string;
export declare function jsonLdWebSite(meta: Pick<SeoMeta, 'title' | 'description' | 'canonical' | 'siteName'>): Record<string, unknown>;
export declare function jsonLdProduct(meta: {
    name: string;
    description?: string;
    url?: string;
    image?: string;
    sku?: string;
    brand?: string;
    price?: number;
    currency?: string;
    availability?: 'InStock' | 'OutOfStock' | 'PreOrder';
}): Record<string, unknown>;
export declare function jsonLdOrganization(meta: {
    name: string;
    url?: string;
    email?: string;
    areaServed?: string;
}): Record<string, unknown>;
export declare function jsonLdVideoGame(meta: {
    name: string;
    description?: string;
    url?: string;
    image?: string;
    genre?: string;
    gamePlatform?: string[];
    publisher?: string;
    offers?: {
        price: number;
        currency: string;
    };
}): Record<string, unknown>;
export declare function jsonLdArticle(meta: {
    headline: string;
    description?: string;
    url?: string;
    image?: string;
    datePublished?: string;
    dateModified?: string;
    authorName?: string;
    publisherName?: string;
    author?: string;
}): Record<string, unknown>;
export declare function jsonLdNewsArticle(meta: {
    headline: string;
    description?: string;
    url?: string;
    image?: string;
    datePublished?: string;
    dateModified?: string;
    authorName?: string;
    publisherName?: string;
    section?: string;
}): Record<string, unknown>;
export declare function jsonLdBreadcrumbList(items: Array<{
    name: string;
    url?: string;
}>): Record<string, unknown>;
export declare function jsonLdFaqPage(items: Array<{
    q: string;
    a: string;
}>): Record<string, unknown>;
export declare function jsonLdItemList(items: Array<{
    name: string;
    url?: string;
}>, name?: string): Record<string, unknown>;
