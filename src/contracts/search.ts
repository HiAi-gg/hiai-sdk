/**
 * Site search contract. Provider/backend is replaceable;
 * UI talks only to this shape.
 */

export const SEARCH_API_PREFIX = '/api/v1/search' as const;

export const SEARCH_HIT_TYPES = [
  'product',
  'collection',
  'article',
  'page',
  'category',
  'topic',
  'question',
  'provider',
  'game',
  'ingredient',
  'guide',
  'brand',
  'project',
  'robot',
  'company',
  'technology',
  'author',
  'signal',
  'look',
  'story',
  'city',
] as const;
export type SearchHitType = (typeof SEARCH_HIT_TYPES)[number];

export interface SearchQuery {
  q: string;
  types?: SearchHitType[];
  page?: number;
  limit?: number;
}

export interface SearchHit {
  type: SearchHitType;
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  href: string;
  image?: string;
  priceLabel?: string;
  score?: number;
  group?: string;
}

export interface SearchHitGroup {
  label: string;
  type: SearchHitType;
  hits: SearchHit[];
}

export interface SearchResult {
  q: string;
  hits: SearchHit[];
  total: number;
  page: number;
  limit: number;
  suggestions?: SearchSuggestion[];
  popular?: SearchHit[];
  groups?: SearchHitGroup[];
  recent?: string[];
}

export interface SearchSuggestion {
  label: string;
  href: string;
  kind: 'category' | 'query' | 'collection';
}

export const EMPTY_SEARCH_RESULT: SearchResult = Object.freeze({
  q: '',
  hits: Object.freeze([]) as unknown as SearchHit[],
  total: 0,
  page: 1,
  limit: 12,
  suggestions: Object.freeze([]) as unknown as SearchSuggestion[],
  popular: Object.freeze([]) as unknown as SearchHit[],
});
