import { adaptLegacySiteId } from './bindings';

export const SITES_API_PREFIX = '/api/v1/sites' as const;
export const HOMEPAGE_BLOCKS_API_PREFIX = '/api/v1/homepage-blocks' as const;
export const ARTICLES_API_PREFIX = '/api/v1/articles' as const;
export const SITE_CONTENT_API_PREFIX = '/api/v1/site-content' as const;
export const TRANSLATIONS_API_PREFIX = '/api/v1/translations' as const;

export interface SiteSummary {
  /** Canonical string siteId (UUID, leading-zero string like `"007"`, or stringified legacy numeric ID). */
  id: string;
  slug: string;
  path?: string;
  name: string;
  domain?: string;
  description?: string;
  status?: string;
  theme?: string;
  settings?: {
    defaultLanguage?: string;
    availableLanguages?: string[];
  };
  config?: Record<string, unknown>;
}

/** Legacy shape still accepted via `adaptLegacySiteSummary` for numeric-ID `/api/v1/sites` backends. */
export interface LegacySiteSummary extends Omit<SiteSummary, 'id'> {
  id: number | string;
}

export function adaptLegacySiteSummary(raw: LegacySiteSummary): SiteSummary {
  return {
    ...raw,
    id: adaptLegacySiteId(raw.id),
  };
}

export interface HomepageBlock {
  id: number | string;
  type: string;
  title?: string;
  content?: Record<string, unknown>;
  settings?: Record<string, unknown>;
  schema_version?: number;
  order_index?: number;
  order?: number;
  visible?: boolean;
  capabilities?: string[];
}

export interface ArticleCard {
  id?: number;
  slug: string;
  title: string;
  excerpt?: string;
  content?: string;
  language?: string;
  author?: string;
  published_at?: string;
  image_url?: string;
}

export interface ArticlesListResult {
  articles: ArticleCard[];
  total: number;
  page: number;
  limit: number;
}

export interface CustomPage {
  slug: string;
  title: string;
  language?: string;
  blocks_json?: HomepageBlock[];
  is_published?: boolean;
}

export interface SitePageIndexItem {
  slug: string;
  title?: string;
  is_published?: boolean;
}

export interface SiteCopyResult {
  siteSlug: string;
  language: string;
  content: Record<string, string>;
}
