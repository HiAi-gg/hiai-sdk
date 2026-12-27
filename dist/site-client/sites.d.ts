import { type ArticleCard, type ArticlesListResult, type CustomPage, type HomepageBlock, type SiteCopyResult, type SitePageIndexItem, type SiteSummary } from '../contracts/sites';
import { type FetchImpl } from './http';
export interface SitesFetchOptions {
    apiBase: string;
    fetch?: FetchImpl;
}
export declare function getSite(slug: string, opts: SitesFetchOptions): Promise<SiteSummary | null>;
export declare function listHomepageBlocks(siteId: number | string, opts: SitesFetchOptions & {
    lang?: string;
}): Promise<HomepageBlock[]>;
export declare function listArticles(siteSlug: string, opts: SitesFetchOptions & {
    page?: number;
    limit?: number;
    language?: string;
}): Promise<ArticlesListResult>;
export declare function getArticle(siteSlug: string, articleSlug: string, opts: SitesFetchOptions & {
    language?: string;
}): Promise<ArticleCard | null>;
export declare function getCustomPage(siteSlug: string, pageSlug: string, opts: SitesFetchOptions & {
    lang?: string;
}): Promise<CustomPage | null>;
export declare function listCustomPages(siteSlug: string, opts: SitesFetchOptions): Promise<SitePageIndexItem[]>;
export declare function getSiteCopy(siteSlug: string, opts: SitesFetchOptions & {
    lang?: string;
}): Promise<SiteCopyResult>;
export declare function getStructuredContent(siteSlug: string, contentKey: string, opts: SitesFetchOptions & {
    lang?: string;
}): Promise<Record<string, unknown> | null>;
export declare function getUiTranslations(lang: string, opts: SitesFetchOptions & {
    siteSlug?: string;
}): Promise<Record<string, string>>;
export declare function listRelatedArticles(siteSlug: string, articleSlug: string, opts: SitesFetchOptions & {
    language?: string;
    limit?: number;
}): Promise<ArticleCard[]>;
