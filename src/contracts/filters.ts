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
