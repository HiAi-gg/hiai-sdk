/**
 * Deterministic filter/query serialization for discovery URLs.
 * Example: /discover?mood=cozy&playtime=short&platform=steam-deck
 */

export type FilterValue = string | string[] | undefined;

export type FilterMap = Record<string, FilterValue>;

function splitList(value: string): string[] {
  return value
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
}

export function parseFilterQuery(
  search: string | URLSearchParams,
  keys: readonly string[],
): FilterMap {
  const params = typeof search === 'string' ? new URLSearchParams(search.replace(/^\?/, '')) : search;
  const out: FilterMap = {};
  for (const key of keys) {
    const raw = params.get(key);
    if (!raw) continue;
    const list = splitList(raw);
    out[key] = list.length > 1 ? list : list[0];
  }
  return out;
}

export function serializeFilterQuery(filters: FilterMap): string {
  const params = new URLSearchParams();
  const keys = Object.keys(filters).sort();
  for (const key of keys) {
    const value = filters[key];
    if (value == null || value === '' || value === 'all') continue;
    if (Array.isArray(value)) {
      const cleaned = value.map((item) => item.trim()).filter(Boolean);
      if (!cleaned.length) continue;
      params.set(key, cleaned.join(','));
    } else {
      params.set(key, value);
    }
  }
  return params.toString();
}

export function toggleFilterValue(current: FilterValue, next: string, allValue = 'all'): FilterValue {
  if (next === allValue) return allValue;
  const list = Array.isArray(current) ? [...current] : current && current !== allValue ? [current] : [];
  const idx = list.indexOf(next);
  if (idx >= 0) list.splice(idx, 1);
  else list.push(next);
  if (!list.length) return allValue;
  return list.length === 1 ? list[0] : list;
}

export function filterList(value: FilterValue): string[] {
  if (!value || value === 'all') return [];
  return Array.isArray(value) ? value : [value];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ListQueryParams {
  q?: string;
  page: number;
  limit: number;
  sort?: string;
  filters: FilterMap;
}

export interface ListResult<T> {
  items: T[];
  pagination: PaginationMeta;
  query: ListQueryParams;
}

export function parseListQuery(
  search: string | URLSearchParams,
  filterKeys: readonly string[],
  defaults: { page?: number; limit?: number; maxLimit?: number; sort?: string } = {},
): ListQueryParams {
  const params = typeof search === 'string' ? new URLSearchParams(search.replace(/^\?/, '')) : search;
  const rawPage = Number.parseInt(params.get('page') ?? '', 10);
  const rawLimit = Number.parseInt(params.get('limit') ?? '', 10);
  const maxLimit = defaults.maxLimit ?? 100;
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : (defaults.page ?? 1);
  const limit =
    Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, maxLimit) : (defaults.limit ?? 20);
  const q = params.get('q')?.trim() || undefined;
  const sort = params.get('sort')?.trim() || defaults.sort;
  return {
    q,
    page,
    limit,
    sort,
    filters: parseFilterQuery(params, filterKeys),
  };
}

export function serializeListQuery(query: Partial<ListQueryParams>): string {
  const params = new URLSearchParams();
  if (query.q && query.q.trim()) params.set('q', query.q.trim());
  if (query.page && query.page > 1) params.set('page', String(Math.floor(query.page)));
  if (query.limit && query.limit > 0) params.set('limit', String(Math.floor(query.limit)));
  if (query.sort && query.sort.trim()) params.set('sort', query.sort.trim());
  if (query.filters) {
    const filterParams = new URLSearchParams(serializeFilterQuery(query.filters));
    for (const [k, v] of filterParams.entries()) {
      params.set(k, v);
    }
  }
  return params.toString();
}

export function createEmptyListResult<T>(query: ListQueryParams): ListResult<T> {
  return {
    items: [],
    pagination: {
      page: query.page,
      limit: query.limit,
      total: 0,
      totalPages: 0,
      hasNext: false,
      hasPrev: query.page > 1,
    },
    query,
  };
}
