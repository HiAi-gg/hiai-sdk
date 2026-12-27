import { type PublicVerifyPolicy, type PublicVerifySitePolicy } from "./contract";
export declare function fetchAnonymousPublicArticle(url: string, opts?: {
    fetch?: typeof fetch;
    policy?: Partial<PublicVerifyPolicy>;
    site?: PublicVerifySitePolicy;
}): Promise<{
    ok: boolean;
    status?: number;
    json?: Record<string, unknown>;
    reason?: string;
}>;
/**
 * Keys that must never appear on an anonymous public article body.
 * Matched case-insensitively at the top level only, so article copy can contain the words.
 */
export declare function verifyPublicArticleTranslation(input: {
    readonly publicBaseUrl?: string;
    readonly articleId: string;
    readonly targetLocale: string;
    readonly sourceLocale?: string;
    readonly revision: string;
    readonly sourceArticleRevision?: string;
    readonly fetch?: typeof fetch;
    readonly policy?: Partial<PublicVerifyPolicy>;
    /** Per-site origin and exact hosts. Replaces the default allowlist for this call. */
    readonly site?: PublicVerifySitePolicy;
}): Promise<{
    readonly ok: true;
    readonly url: string;
    readonly locale: string;
    readonly revision: string;
    readonly articleId: string;
    readonly sourceArticleRevision: string;
} | {
    readonly ok: false;
    readonly url?: string;
    readonly reason: string;
}>;
