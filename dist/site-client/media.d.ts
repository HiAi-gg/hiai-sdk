import { type MediaUploadError, type MediaUploadResult } from '../contracts/media';
import { type FetchImpl } from './http';
export declare function uploadMedia(file: File, opts: {
    apiBase: string;
    fetch?: FetchImpl;
    siteId?: string | number;
    siteSlug?: string;
    articleId?: string | number;
}): Promise<MediaUploadResult | MediaUploadError>;
