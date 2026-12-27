import { type BookingSubmitPayload, type ContactSubmitPayload, type FormSubmissionRequest, type FormSubmissionResult, type InquirySubmitPayload, type NewsletterSubmitPayload, type ReferralSubmitPayload } from '../contracts/forms';
import { type TourInquiryPayload } from '../contracts/travel';
import { type AnalyticsItem } from './analytics';
export interface CreateWebsClientOptions {
    siteSlug: string;
    apiBase: string;
    fetch?: typeof fetch;
    mediaOrigin?: string;
    /** Accepts legacy numeric IDs or string IDs (UUID / leading-zero IDs like `"007"`). */
    siteId?: number | string;
    /** `'v1'` (default, `/api/v1/sites`) or `'studio'` (`/api/sites`). */
    apiMode?: 'v1' | 'studio';
}
export declare function createWebsClient(opts: CreateWebsClientOptions): {
    siteSlug: string;
    apiBase: string;
    siteId: string | undefined;
    sitesApiPrefix: "/api/sites" | "/api/v1/sites";
    forms: {
        submit(req: Omit<FormSubmissionRequest, "siteSlug"> & {
            siteSlug?: string;
        }): Promise<FormSubmissionResult>;
        submitContact(payload: ContactSubmitPayload & {
            honeypot?: string;
        }, extra?: {
            lang?: string;
            variant?: string;
        }): Promise<FormSubmissionResult>;
        submitInquiry(payload: InquirySubmitPayload, extra?: {
            lang?: string;
            variant?: string;
        }): Promise<FormSubmissionResult>;
        submitNewsletter(payload: NewsletterSubmitPayload | string, extra?: {
            lang?: string;
            variant?: string;
        }): Promise<FormSubmissionResult>;
        submitReferral(payload: ReferralSubmitPayload, extra?: {
            lang?: string;
            variant?: string;
        }): Promise<FormSubmissionResult>;
        submitBooking(payload: BookingSubmitPayload, extra?: {
            lang?: string;
            variant?: string;
        }): Promise<FormSubmissionResult>;
        submitTourInquiry(payload: TourInquiryPayload | Record<string, unknown>, extra?: {
            lang?: string;
            variant?: string;
            eventId?: string;
        }): Promise<FormSubmissionResult>;
        getSchema(formType: string, variant?: string): Promise<FormSubmissionResult | {
            spec: unknown;
        }>;
    };
    sites: {
        get(slug?: string): Promise<import("../contracts").SiteSummary | null>;
        homepage(siteId: number | string, lang?: string): Promise<import("../contracts").HomepageBlock[]>;
        pages: {
            list(): Promise<import("../contracts").SitePageIndexItem[]>;
            get(pageSlug: string, lang?: string): Promise<import("../contracts").CustomPage | null>;
        };
        copy(lang?: string): Promise<import("../contracts").SiteCopyResult>;
        structured(key: string, lang?: string): Promise<Record<string, unknown> | null>;
        translations(lang: string): Promise<Record<string, string>>;
    };
    articles: {
        list(extra?: {
            page?: number;
            limit?: number;
            language?: string;
        }): Promise<import("../contracts").ArticlesListResult>;
        get(articleSlug: string, language?: string): Promise<import("../contracts").ArticleCard | null>;
        related(articleSlug: string, extra?: {
            language?: string;
            limit?: number;
        }): Promise<import("../contracts").ArticleCard[]>;
    };
    media: {
        url(objectKey: string): string;
        upload(file: File, extra?: {
            siteId?: string | number;
            articleId?: string | number;
        }): Promise<import("../contracts").MediaUploadResult | import("../contracts").MediaUploadError>;
    };
    auth: {
        createClient(): Promise<import("better-auth/client").AuthClient<{
            baseURL: string;
        }>>;
        signInEmail(payload: {
            email: string;
            password: string;
        }): Promise<{
            data: Omit<{
                redirect: boolean;
                token: string;
                url?: string | undefined;
                user: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined | undefined;
                };
            }, "user"> & {
                user: import("better-auth").StripEmptyObjects<{
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined;
                }>;
            };
            error: null;
        } | {
            data: null;
            error: {
                code?: string | undefined | undefined;
                message?: string | undefined | undefined;
                status: number;
                statusText: string;
            };
        }>;
        signUpEmail(payload: {
            email: string;
            password: string;
            name?: string;
        }): Promise<{
            data: (Omit<{
                token: null;
                user: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined | undefined;
                };
            }, "user"> & {
                user: import("better-auth").StripEmptyObjects<{
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined;
                }>;
            }) | (Omit<{
                token: string;
                user: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined | undefined;
                };
            }, "user"> & {
                user: import("better-auth").StripEmptyObjects<{
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined;
                }>;
            });
            error: null;
        } | {
            data: null;
            error: {
                code?: string | undefined | undefined;
                message?: string | undefined | undefined;
                status: number;
                statusText: string;
            };
        }>;
        signOut(): Promise<{
            data: {
                success: boolean;
                url: string | undefined;
                redirect: boolean | undefined;
            };
            error: null;
        } | {
            data: null;
            error: {
                code?: string | undefined | undefined;
                message?: string | undefined | undefined;
                status: number;
                statusText: string;
            };
        }>;
        session(): Promise<import("../contracts").AuthSessionUser | null>;
    };
    checkout: {
        redirect(url: string): void;
    };
    commerce: {
        products: {
            list(query?: import("../contracts").CatalogQuery): Promise<import("../contracts").CommerceResult<import("../contracts").CatalogResult>>;
            get(slug: string): Promise<import("../contracts").CommerceResult<import("../contracts").Product>>;
        };
        collections: {
            list(): Promise<import("../contracts").CommerceResult<import("../contracts").Collection[]>>;
            get(slug: string): Promise<import("../contracts").CommerceResult<import("../contracts").Collection>>;
        };
        cart: {
            get(cartId?: string | null): Promise<import("../contracts").CommerceResult<import("../contracts").Cart>>;
            add(input: {
                variantId: string;
                quantity?: number;
                cartId?: string;
            }): Promise<import("../contracts").CommerceResult<import("../contracts").Cart>>;
            update(input: {
                lineId: string;
                quantity: number;
                cartId?: string;
            }): Promise<import("../contracts").CommerceResult<import("../contracts").Cart>>;
            remove(input: {
                lineId: string;
                cartId?: string;
            }): Promise<import("../contracts").CommerceResult<import("../contracts").Cart>>;
            checkout(cartId?: string | null): Promise<import("../contracts").CommerceResult<import("../contracts").CheckoutStartResult>>;
        };
    };
    search: {
        query(input: {
            q: string;
            types?: Array<"product" | "collection" | "article" | "page" | "category" | "topic" | "question" | "provider">;
            page?: number;
            limit?: number;
        }): Promise<import("../contracts").CommerceResult<import("../contracts").SearchResult>>;
    };
    passport: {
        geo(q: string): Promise<unknown>;
        me(timeframe?: import("../contracts").PassportTimeframe): Promise<unknown>;
        year(year: number): Promise<unknown>;
        createVisit(body: Record<string, unknown>): Promise<unknown>;
        updateVisit(id: string, body: Record<string, unknown>): Promise<unknown>;
        deleteVisit(id: string): Promise<unknown>;
        setRating(body: Record<string, unknown>): Promise<unknown>;
        respondSuggestion(id: string, accept: boolean): Promise<unknown>;
        createShare(body: {
            format: import("../contracts").ShareFormat;
            theme?: import("../contracts").ShareTheme;
            timeframe: import("../contracts").PassportTimeframe;
            disclosure: import("../contracts").ShareDisclosure;
            displayName?: string;
        }): Promise<unknown>;
        getShare(token: string): Promise<unknown>;
        createPoll(body: Record<string, unknown>): Promise<unknown>;
        getPoll(token: string): Promise<unknown>;
        votePoll(token: string, optionId: string): Promise<unknown>;
        publicProfile(username: string): Promise<unknown>;
        destination(slug: string): Promise<unknown>;
    };
    analytics: {
        lead(formName?: string): void;
        event(name: string, extra?: {
            source?: string;
            form_name?: string;
        }): void;
        pageView(): void;
        viewProduct(item: AnalyticsItem): void;
        viewCollection(slug: string): void;
        search(query: string): void;
        selectProduct(item: AnalyticsItem): void;
        addToCart(item: AnalyticsItem): void;
        removeFromCart(item: AnalyticsItem): void;
        beginCheckout(): void;
        articleOpened(slug: string): void;
        topicSelected(slug: string): void;
        recommendationViewed(slug: string): void;
        partnerCta(item: AnalyticsItem): void;
        providerOpened(slug: string): void;
        providerReferral(slug: string): void;
        newsletterSubmitted(): void;
    };
};
export type WebsClient = ReturnType<typeof createWebsClient>;
