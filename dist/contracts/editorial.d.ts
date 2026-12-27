/**
 * Editorial article blocks. Sites compose these; UI does not fetch.
 */
export declare const ARTICLE_BLOCK_TYPES: readonly ["intro", "text", "heading", "quote", "image", "gallery", "video", "game", "note", "cta", "related", "paragraph", "figure", "pullquote", "fact_callout", "editorial_opinion", "unverified_claim", "source_quote", "technical_explanation", "practical_takeaway", "specification_table", "diagram", "code_snippet", "source_list", "lead", "image_pair", "caption", "product_group", "look", "brand_reference", "numbered_list", "divider", "full_bleed", "editorial_note"];
export type ArticleBlockType = (typeof ARTICLE_BLOCK_TYPES)[number];
export type ArticleBlock = {
    type: 'intro';
    html: string;
} | {
    type: 'text';
    html: string;
} | {
    type: 'heading';
    text: string;
    id?: string;
} | {
    type: 'quote';
    quote: string;
    attribution?: string;
} | {
    type: 'image';
    src: string;
    alt: string;
    caption?: string;
} | {
    type: 'gallery';
    items: Array<{
        src: string;
        alt: string;
    }>;
} | {
    type: 'video';
    src: string;
    poster?: string;
    title?: string;
    duration?: string;
} | {
    type: 'game';
    slug: string;
    rank?: number;
    why?: string;
    note?: string;
} | {
    type: 'note';
    html: string;
    label?: string;
} | {
    type: 'cta';
    heading: string;
    body?: string;
    label: string;
    href: string;
} | {
    type: 'related';
    slugs: string[];
    heading?: string;
} | {
    type: 'paragraph';
    html: string;
    lead?: boolean;
} | {
    type: 'figure';
    src?: string;
    alt: string;
    caption?: string;
    credit?: string;
    svg?: string;
} | {
    type: 'pullquote';
    quote: string;
    attribution?: string;
} | {
    type: 'fact_callout';
    html: string;
    label?: string;
} | {
    type: 'editorial_opinion';
    html: string;
    label?: string;
} | {
    type: 'unverified_claim';
    html: string;
    label?: string;
} | {
    type: 'source_quote';
    quote: string;
    attribution?: string;
    href?: string;
} | {
    type: 'technical_explanation';
    html: string;
    label?: string;
    formula?: string;
    meta?: string;
} | {
    type: 'practical_takeaway';
    items: Array<{
        n: string;
        html: string;
    }>;
} | {
    type: 'specification_table';
    caption?: string;
    rows: Array<{
        label: string;
        value: string;
    }>;
} | {
    type: 'diagram';
    svg: string;
    caption?: string;
    scale?: string;
} | {
    type: 'code_snippet';
    code: string;
    language?: string;
    caption?: string;
} | {
    type: 'source_list';
    heading?: string;
    items: Array<{
        title: string;
        href?: string;
        publisher?: string;
        note?: string;
    }>;
} | {
    type: 'lead';
    html: string;
} | {
    type: 'image_pair';
    items: Array<{
        src: string;
        alt: string;
        caption?: string;
    }>;
} | {
    type: 'caption';
    html: string;
} | {
    type: 'product_group';
    heading?: string;
    kicker?: string;
    productSlugs: string[];
    note?: string;
} | {
    type: 'look';
    slug: string;
    heading?: string;
    note?: string;
} | {
    type: 'brand_reference';
    slug: string;
    heading?: string;
    note?: string;
} | {
    type: 'numbered_list';
    heading?: string;
    items: string[];
} | {
    type: 'divider';
} | {
    type: 'full_bleed';
    src: string;
    alt: string;
    caption?: string;
} | {
    type: 'editorial_note';
    html: string;
    label?: string;
};
export interface EditorialSource {
    id: string;
    title: string;
    url?: string;
    publisher?: string;
    publishedAt?: string;
    accessedAt?: string;
    verification?: 'verified' | 'reported' | 'analysis' | 'experimental' | 'unverified';
    editorialNote?: string;
}
export interface EditorialArticle {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    kicker?: string;
    heroSrc?: string;
    heroAlt?: string;
    author?: string;
    authorImage?: string;
    publishedAt: string;
    updatedAt?: string;
    readMinutes?: number;
    shareCountLabel?: string;
    tags?: string[];
    relatedSlugs?: string[];
    toc?: Array<{
        id: string;
        label: string;
    }>;
    blocks: ArticleBlock[];
    sources?: EditorialSource[];
    materialType?: string;
    difficulty?: string;
    verification?: string;
}
export declare const ARTICLE_API_PREFIX: "/api/v1/articles";
