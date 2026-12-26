import { SEARCH_API_PREFIX, type SearchQuery, type SearchResult } from '../contracts/search';
import type { CommerceResult } from '../contracts/commerce';
import { normalizeBase, type FetchImpl } from './http';

export interface SearchFetchOptions {
  apiBase: string;
  fetch?: FetchImpl;
}

export async function querySearch(
  input: SearchQuery,
  opts: SearchFetchOptions,
): Promise<CommerceResult<SearchResult>> {
  const fetchImpl = opts.fetch ?? globalThis.fetch;
  const params = new URLSearchParams({ q: input.q });
  if (input.types?.length) params.set('types', input.types.join(','));
  if (input.page) params.set('page', String(input.page));
  if (input.limit) params.set('limit', String(input.limit));
  try {
    const res = await fetchImpl(`${normalizeBase(opts.apiBase)}${SEARCH_API_PREFIX}?${params}`);
    const json = (await res.json()) as {
      success?: boolean;
      data?: SearchResult;
      error?: string;
      code?: string;
    };
    if (res.ok && json.data) return { success: true, data: json.data };
    return {
      success: false,
      error: json.error || 'Search failed',
      code: json.code || 'UNKNOWN',
      retryable: res.status >= 500,
    };
  } catch {
    return { success: false, error: 'Network error. Please try again.', code: 'NETWORK', retryable: true };
  }
}
