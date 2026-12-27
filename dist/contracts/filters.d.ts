/**
 * Deterministic filter/query serialization for discovery URLs.
 * Example: /discover?mood=cozy&playtime=short&platform=steam-deck
 */
export type FilterValue = string | string[] | undefined;
export type FilterMap = Record<string, FilterValue>;
export declare function parseFilterQuery(search: string | URLSearchParams, keys: readonly string[]): FilterMap;
export declare function serializeFilterQuery(filters: FilterMap): string;
export declare function toggleFilterValue(current: FilterValue, next: string, allValue?: string): FilterValue;
export declare function filterList(value: FilterValue): string[];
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
export declare function parseListQuery(search: string | URLSearchParams, filterKeys: readonly string[], defaults?: {
    page?: number;
    limit?: number;
    maxLimit?: number;
    sort?: string;
}): ListQueryParams;
export declare function serializeListQuery(query: Partial<ListQueryParams>): string;
export declare function createEmptyListResult<T>(query: ListQueryParams): ListResult<T>;
