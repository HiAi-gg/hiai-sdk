import type { AuthSessionUser, SignInEmailPayload, SignUpEmailPayload } from '../contracts/auth';
/**
 * Better Auth `createAuthClient` needs an absolute URL whose path is the auth
 * mount (`/api/auth`). `withPath` skips appending that mount when the URL
 * already has a pathname (kit `paths.base`, e.g. `/portal`), which otherwise
 * posts to `{origin}{base}/sign-in/email` and 404s.
 */
export declare function resolveAuthBaseURL(baseURL: string): string;
export declare function loadAuthClient(baseURL: string): Promise<import("better-auth/client").AuthClient<{
    baseURL: string;
}>>;
export declare function signInEmail(baseURL: string, payload: SignInEmailPayload): Promise<{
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
export declare function signUpEmail(baseURL: string, payload: SignUpEmailPayload): Promise<{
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
export declare function signOut(baseURL: string): Promise<{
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
export declare function getSession(baseURL: string): Promise<AuthSessionUser | null>;
