/**
 * Site search contract. Provider/backend is replaceable;
 * UI talks only to this shape.
 */
export declare const SEARCH_API_PREFIX: "/api/v1/search";
export declare const SEARCH_HIT_TYPES: readonly ["product", "collection", "article", "page", "category", "topic", "question", "provider", "game", "ingredient", "guide", "brand", "project", "robot", "company", "technology", "author", "signal", "look", "story", "city"];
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
export declare const EMPTY_SEARCH_RESULT: SearchResult;
