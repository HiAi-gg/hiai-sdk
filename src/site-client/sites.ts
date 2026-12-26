import {
  ARTICLES_API_PREFIX,
  HOMEPAGE_BLOCKS_API_PREFIX,
  SITE_CONTENT_API_PREFIX,
  SITES_API_PREFIX,
  TRANSLATIONS_API_PREFIX,
  adaptLegacySiteSummary,
  type ArticleCard,
  type ArticlesListResult,
  type CustomPage,
  type HomepageBlock,
  type LegacySiteSummary,
  type SiteCopyResult,
  type SitePageIndexItem,
  type SiteSummary,
} from '../contracts/sites';
import { adaptLegacySiteId } from '../contracts/bindings';
import { normalizeBase, type FetchImpl } from './http';

export interface SitesFetchOptions {
  apiBase: string;
  fetch?: FetchImpl;
}

function f(opts: SitesFetchOptions): FetchImpl {
  return opts.fetch ?? globalThis.fetch;
}

export async function getSite(slug: string, opts: SitesFetchOptions): Promise<SiteSummary | null> {
  try {
    const res = await f(opts)(`${normalizeBase(opts.apiBase)}${SITES_API_PREFIX}/${encodeURIComponent(slug)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { site?: LegacySiteSummary } & LegacySiteSummary;
    const raw = data.site || data;
    return raw && raw.id !== undefined ? adaptLegacySiteSummary(raw) : (raw as SiteSummary);
  } catch {
    return null;
  }
}

export async function listHomepageBlocks(
  siteId: number | string,
  opts: SitesFetchOptions & { lang?: string },
): Promise<HomepageBlock[]> {
  try {
    const idStr = adaptLegacySiteId(siteId);
    const lang = opts.lang || 'en';
    const res = await f(opts)(
      `${normalizeBase(opts.apiBase)}${HOMEPAGE_BLOCKS_API_PREFIX}/site/${encodeURIComponent(idStr)}?lang=${encodeURIComponent(lang)}`,
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { blocks?: HomepageBlock[] };
    return data.blocks || [];
  } catch {
    return [];
  }
}

export async function listArticles(
  siteSlug: string,
  opts: SitesFetchOptions & { page?: number; limit?: number; language?: string },
): Promise<ArticlesListResult> {
  const page = opts.page || 1;
  const limit = opts.limit || 10;
  const language = opts.language || 'en';
  const params = new URLSearchParams({
    site: siteSlug,
    page: String(page),
    limit: String(limit),
    language,
  });
  try {
    const res = await f(opts)(`${normalizeBase(opts.apiBase)}${ARTICLES_API_PREFIX}?${params}`);
    if (!res.ok) return { articles: [], total: 0, page, limit };
    const data = (await res.json()) as {
      articles?: ArticleCard[];
      pagination?: { total?: number; page?: number; limit?: number };
      total?: number;
    };
    return {
      articles: data.articles || [],
      total: data.pagination?.total ?? data.total ?? 0,
      page: data.pagination?.page ?? page,
      limit: data.pagination?.limit ?? limit,
    };
  } catch {
    return { articles: [], total: 0, page, limit };
  }
}

export async function getArticle(
  siteSlug: string,
  articleSlug: string,
  opts: SitesFetchOptions & { language?: string },
): Promise<ArticleCard | null> {
  try {
    const language = opts.language || 'en';
    const res = await f(opts)(
      `${normalizeBase(opts.apiBase)}${ARTICLES_API_PREFIX}/${encodeURIComponent(articleSlug)}?language=${encodeURIComponent(language)}`,
      { headers: { 'x-site-slug': siteSlug } },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { article?: ArticleCard } & ArticleCard;
    return data.article || data;
  } catch {
    return null;
  }
}

export async function getCustomPage(
  siteSlug: string,
  pageSlug: string,
  opts: SitesFetchOptions & { lang?: string },
): Promise<CustomPage | null> {
  try {
    const lang = opts.lang || 'en';
    const res = await f(opts)(
      `${normalizeBase(opts.apiBase)}${SITES_API_PREFIX}/${encodeURIComponent(siteSlug)}/pages/${encodeURIComponent(pageSlug)}?lang=${encodeURIComponent(lang)}`,
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { page?: CustomPage };
    return data.page || null;
  } catch {
    return null;
  }
}

export async function listCustomPages(
  siteSlug: string,
  opts: SitesFetchOptions,
): Promise<SitePageIndexItem[]> {
  try {
    const res = await f(opts)(`${normalizeBase(opts.apiBase)}${SITES_API_PREFIX}/${encodeURIComponent(siteSlug)}/pages`);
    if (!res.ok) return [];
    const data = (await res.json()) as { pages?: SitePageIndexItem[] };
    return data.pages || [];
  } catch {
    return [];
  }
}

export async function getSiteCopy(
  siteSlug: string,
  opts: SitesFetchOptions & { lang?: string },
): Promise<SiteCopyResult> {
  const lang = opts.lang || 'en';
  try {
    const res = await f(opts)(
      `${normalizeBase(opts.apiBase)}${SITE_CONTENT_API_PREFIX}/site/${encodeURIComponent(siteSlug)}?lang=${encodeURIComponent(lang)}`,
    );
    if (!res.ok) return { siteSlug, language: lang, content: {} };
    const data = (await res.json()) as { content?: Record<string, string>; language?: string };
    return {
      siteSlug,
      language: data.language || lang,
      content: data.content && typeof data.content === 'object' ? data.content : {},
    };
  } catch {
    return { siteSlug, language: lang, content: {} };
  }
}

export async function getStructuredContent(
  siteSlug: string,
  contentKey: string,
  opts: SitesFetchOptions & { lang?: string },
): Promise<Record<string, unknown> | null> {
  const lang = opts.lang || 'en';
  try {
    const res = await f(opts)(
      `${normalizeBase(opts.apiBase)}${SITES_API_PREFIX}/${encodeURIComponent(siteSlug)}/content/${encodeURIComponent(contentKey)}?lang=${encodeURIComponent(lang)}`,
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { content?: Record<string, unknown> };
    return data.content ?? null;
  } catch {
    return null;
  }
}

export async function getUiTranslations(
  lang: string,
  opts: SitesFetchOptions & { siteSlug?: string },
): Promise<Record<string, string>> {
  try {
    const site = opts.siteSlug ? `?site=${encodeURIComponent(opts.siteSlug)}` : '';
    const res = await f(opts)(
      `${normalizeBase(opts.apiBase)}${TRANSLATIONS_API_PREFIX}/ui/${encodeURIComponent(lang)}${site}`,
    );
    if (!res.ok) return {};
    const data = (await res.json()) as { translations?: Record<string, string> } & Record<string, string>;
    if (data.translations && typeof data.translations === 'object') return data.translations;
    const { translations: _t, ...rest } = data;
    return rest;
  } catch {
    return {};
  }
}

export async function listRelatedArticles(
  siteSlug: string,
  articleSlug: string,
  opts: SitesFetchOptions & { language?: string; limit?: number },
): Promise<ArticleCard[]> {
  const language = opts.language || 'en';
  const limit = opts.limit || 3;
  try {
    const res = await f(opts)(
      `${normalizeBase(opts.apiBase)}${ARTICLES_API_PREFIX}/${encodeURIComponent(articleSlug)}/related?limit=${limit}&lang=${encodeURIComponent(language)}`,
      { headers: { 'x-site-slug': siteSlug } },
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { related?: ArticleCard[]; articles?: ArticleCard[] };
    return data.related || data.articles || [];
  } catch {
    return [];
  }
}
