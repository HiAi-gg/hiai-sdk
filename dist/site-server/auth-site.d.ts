export interface SiteAuthSchema {
    user: unknown;
    session: unknown;
    account: unknown;
    verification: unknown;
}
export interface CreateSiteAuthOptions {
    /** Drizzle database from the host-stack `app_<slug>` DB. */
    db: unknown;
    schema: SiteAuthSchema;
    secret: string;
    baseURL: string;
    trustedOrigins: string[];
    /** Optional Better Auth cookie/advanced flags. HTTP localhost + HTTPS LAN need Secure=false. */
    advanced?: {
        useSecureCookies?: boolean;
        defaultCookieAttributes?: {
            sameSite?: "lax" | "strict" | "none";
            secure?: boolean;
            httpOnly?: boolean;
            path?: string;
        };
    };
}
/**
 * Own-API Better Auth factory (own-api). Platform-client sites use
 * `createWebsClient().auth` against the central webs `/api/auth` instead.
 * Peers: `better-auth`, `drizzle-orm`.
 */
export declare function createSiteAuth(opts: CreateSiteAuthOptions): Promise<import("better-auth").Auth<{
    database: (options: import("better-auth").BetterAuthOptions) => import("better-auth").DBAdapter<import("better-auth").BetterAuthOptions>;
    emailAndPassword: {
        enabled: true;
    };
    advanced?: {
        useSecureCookies?: boolean;
        defaultCookieAttributes?: {
            sameSite?: "lax" | "strict" | "none";
            secure?: boolean;
            httpOnly?: boolean;
            path?: string;
        };
    } | undefined;
    secret: string;
    baseURL: string;
    trustedOrigins: string[];
}>>;
