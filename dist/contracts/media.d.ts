/**
 * Neutral media contract (env keys, URL prefix, object prefix).
 * Zero runtime dependencies. Never import backend source from a site.
 */
export declare const MEDIA_API_PREFIX: "/api/v1/images";
export declare const MEDIA_OBJECT_PREFIX_DEFAULT: "sites";
export declare const MEDIA_ENV_KEYS: {
    readonly origin: "PUBLIC_MEDIA_ORIGIN";
    readonly prefix: "PUBLIC_MEDIA_PREFIX";
    readonly bucket: "PUBLIC_MEDIA_BUCKET";
};
export type MediaEnvKey = (typeof MEDIA_ENV_KEYS)[keyof typeof MEDIA_ENV_KEYS];
export interface MediaContract {
    apiPrefix: typeof MEDIA_API_PREFIX;
    objectPrefixDefault: typeof MEDIA_OBJECT_PREFIX_DEFAULT;
    envKeys: typeof MEDIA_ENV_KEYS;
}
export declare const MEDIA_CONTRACT: MediaContract;
export declare function buildMediaObjectKey(siteSlug: string, filename: string, objectPrefix?: "sites"): string;
export declare function buildMediaUrl(origin: string, objectKey: string): string;
export declare const MEDIA_UPLOAD_PATH: "/api/v1/images/upload";
export declare const MEDIA_UPLOAD_MAX_BYTES: number;
export declare const MEDIA_ALLOWED_TYPES: readonly ["image/jpeg", "image/png", "image/gif", "image/webp"];
export interface MediaUploadResult {
    success: true;
    url: string;
    filename?: string;
}
export interface MediaUploadError {
    success: false;
    error: string;
    code?: string;
}
