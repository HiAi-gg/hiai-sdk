import { type CreateBindingRequest, type SiteBinding } from '../contracts/bindings';
import { type AdminRequestReceipt, type OfferRedirectResponse, type StorefrontCatalogSnapshot, type StorefrontMarket } from '../contracts/storefront';
import { type FetchImpl } from '../site-client/http';
export declare const ADMIN_WEBS_INTEGRATION_PREFIX: "/api/integrations/webs/v1";
export declare const WEBS_SERVICE_TOKEN_ISSUER: "urn:webs:api";
export declare const WEBS_SERVICE_TOKEN_AUDIENCE: "urn:hiai:admin";
export declare const WEBS_SERVICE_TOKEN_MAX_TTL_SECONDS: 60;
export declare const WEBS_SERVICE_SCOPES: readonly ["webs:bindings", "webs:catalog", "webs:requests", "webs:store"];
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
export declare function signWebsServiceToken(opts: SignWebsServiceTokenOptions): string;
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
export type GetCatalogResult = {
    notModified: true;
    etag?: string;
} | {
    notModified: false;
    etag?: string;
    catalog: StorefrontCatalogSnapshot;
};
export declare function createAdminIntegrationClient(opts: AdminIntegrationClientOptions): {
    createBinding(input: CreateBindingRequest, signal?: AbortSignal): Promise<SiteBinding>;
    listBindings(signal?: AbortSignal): Promise<SiteBinding[]>;
    getBinding(bindingId: string, signal?: AbortSignal): Promise<SiteBinding>;
    disableBinding(bindingId: string, operationId: string, signal?: AbortSignal): Promise<SiteBinding>;
    restoreBinding(bindingId: string, operationId: string, signal?: AbortSignal): Promise<SiteBinding>;
    getCatalog(input: GetCatalogInput): Promise<GetCatalogResult>;
    listRevisions(bindingId: string, signal?: AbortSignal): Promise<Array<{
        revision: number;
        publishedAt: string;
    }>>;
    resolveOffer(input: {
        bindingId: string;
        offerId: string;
        country?: string;
    }, signal?: AbortSignal): Promise<OfferRedirectResponse>;
    getTourRequestReceipt(input: {
        bindingId: string;
        eventId: string;
    }, signal?: AbortSignal): Promise<AdminRequestReceipt>;
};
export type AdminIntegrationClient = ReturnType<typeof createAdminIntegrationClient>;
