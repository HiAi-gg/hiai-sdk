/**
 * Neutral media contract (env keys, URL prefix, object prefix).
 * Zero runtime dependencies. Never import backend source from a site.
 */

export const MEDIA_API_PREFIX = '/api/v1/images' as const;
export const MEDIA_OBJECT_PREFIX_DEFAULT = 'sites' as const;

export const MEDIA_ENV_KEYS = {
  origin: 'PUBLIC_MEDIA_ORIGIN',
  prefix: 'PUBLIC_MEDIA_PREFIX',
  bucket: 'PUBLIC_MEDIA_BUCKET',
} as const;

export type MediaEnvKey = (typeof MEDIA_ENV_KEYS)[keyof typeof MEDIA_ENV_KEYS];

export interface MediaContract {
  apiPrefix: typeof MEDIA_API_PREFIX;
  objectPrefixDefault: typeof MEDIA_OBJECT_PREFIX_DEFAULT;
  envKeys: typeof MEDIA_ENV_KEYS;
}

export const MEDIA_CONTRACT: MediaContract = Object.freeze({
  apiPrefix: MEDIA_API_PREFIX,
  objectPrefixDefault: MEDIA_OBJECT_PREFIX_DEFAULT,
  envKeys: MEDIA_ENV_KEYS,
});

export function buildMediaObjectKey(
  siteSlug: string,
  filename: string,
  objectPrefix = MEDIA_OBJECT_PREFIX_DEFAULT,
): string {
  const safeSlug = siteSlug.replace(/^\/+|\/+$/g, '');
  const safeName = filename.replace(/^\/+/, '');
  return `${objectPrefix}/${safeSlug}/${safeName}`;
}

export function buildMediaUrl(origin: string, objectKey: string): string {
  const base = origin.replace(/\/+$/, '');
  const key = objectKey.replace(/^\/+/, '');
  if (!base) return `/${key}`;
  return `${base}/${key}`;
}

export const MEDIA_UPLOAD_PATH = `${MEDIA_API_PREFIX}/upload` as const;
export const MEDIA_UPLOAD_MAX_BYTES = 10 * 1024 * 1024;
export const MEDIA_ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'] as const;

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
