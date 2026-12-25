import {
  MEDIA_ALLOWED_TYPES,
  MEDIA_UPLOAD_MAX_BYTES,
  MEDIA_UPLOAD_PATH,
  type MediaUploadError,
  type MediaUploadResult,
} from '../contracts/media';
import { normalizeBase, type FetchImpl } from './http';

export async function uploadMedia(
  file: File,
  opts: {
    apiBase: string;
    fetch?: FetchImpl;
    siteId?: string | number;
    siteSlug?: string;
    articleId?: string | number;
  },
): Promise<MediaUploadResult | MediaUploadError> {
  if (!MEDIA_ALLOWED_TYPES.includes(file.type as (typeof MEDIA_ALLOWED_TYPES)[number])) {
    return { success: false, error: 'Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.', code: 'INVALID_TYPE' };
  }
  if (file.size > MEDIA_UPLOAD_MAX_BYTES) {
    return { success: false, error: 'File too large. Max size is 10MB.', code: 'TOO_LARGE' };
  }

  const body = new FormData();
  body.append('image', file);
  if (opts.siteId != null) body.append('site_id', String(opts.siteId));
  if (opts.siteSlug) body.append('site', opts.siteSlug);
  if (opts.articleId != null) body.append('article_id', String(opts.articleId));

  try {
    const fetchImpl = opts.fetch ?? globalThis.fetch;
    const res = await fetchImpl(`${normalizeBase(opts.apiBase)}${MEDIA_UPLOAD_PATH}`, {
      method: 'POST',
      body,
      credentials: 'include',
    });
    const json = (await res.json().catch(() => ({}))) as { url?: string; filename?: string; error?: string };
    if (!res.ok || !json.url) {
      return { success: false, error: json.error || 'Upload failed', code: String(res.status) };
    }
    return { success: true, url: json.url, filename: json.filename };
  } catch {
    return { success: false, error: 'Network error', code: 'NETWORK' };
  }
}
