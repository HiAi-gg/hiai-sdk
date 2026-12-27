import { type SearchQuery, type SearchResult } from '../contracts/search';
import type { CommerceResult } from '../contracts/commerce';
import { type FetchImpl } from './http';
export interface SearchFetchOptions {
    apiBase: string;
    fetch?: FetchImpl;
}
export declare function querySearch(input: SearchQuery, opts: SearchFetchOptions): Promise<CommerceResult<SearchResult>>;
