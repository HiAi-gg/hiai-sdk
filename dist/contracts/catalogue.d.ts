/**
 * Editorial catalogue contracts for evidence-aware product discovery.
 * Distinct from commerce checkout `Product` — these records never carry
 * commission into scoring, and region is a first-class availability axis.
 */
import type { Money } from './commerce';
export declare const CATALOGUE_API_PREFIX: "/api/v1/catalogue";
export declare const REGION_CODES: readonly ["EU", "US"];
export type RegionCode = (typeof REGION_CODES)[number];
export declare const EVIDENCE_LEVELS: readonly ["STRONG", "MODERATE", "LIMITED", "TRADITIONAL_USE", "INSUFFICIENT"];
export type EvidenceLevel = (typeof EVIDENCE_LEVELS)[number];
export declare const EVIDENCE_LEVEL_LABELS: Record<EvidenceLevel, string>;
export declare const PRODUCT_CATEGORIES: readonly ["functional-coffee", "matcha", "tea", "electrolytes", "protein", "greens", "minerals", "botanicals", "functional-mushrooms"];
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];
export declare const PRODUCT_CATEGORY_LABELS: Record<ProductCategory, string>;
export declare const OFFER_AVAILABILITY: readonly ["in_stock", "unavailable", "region_blocked"];
export type OfferAvailability = (typeof OFFER_AVAILABILITY)[number];
export interface SourceRef {
    id: string;
    title: string;
    publisher?: string;
    year?: number;
    href?: string;
    kind?: 'trial' | 'review' | 'regulator' | 'lab' | 'monograph';
}
export interface RegulatoryStatus {
    region: RegionCode;
    status: string;
    summary: string;
}
export interface Ingredient {
    id: string;
    slug: string;
    name: string;
    latinName?: string;
    aliases: string[];
    category: ProductCategory;
    summary: string;
    description: string;
    forms: string[];
    traditionalUse: string[];
    everydayUse: string[];
    evidenceLevel: EvidenceLevel;
    evidenceSummary: string;
    evidencePoints: string[];
    cautionPoints: string[];
    sources: SourceRef[];
    euStatus: RegulatoryStatus;
    usStatus: RegulatoryStatus;
    dossierNumber?: string;
    family?: string;
    bioactives?: string;
    compoundProfile?: Array<{
        label: string;
        value: string;
    }>;
    relatedIngredientSlugs: string[];
    relatedProductSlugs: string[];
    lastReviewedAt: string;
    reviewedBy?: string;
}
export interface Brand {
    id: string;
    slug: string;
    name: string;
    description: string;
    website?: string;
    regions: RegionCode[];
    testingPolicy: string;
}
export interface Merchant {
    id: string;
    name: string;
    region: RegionCode;
    affiliateNetwork?: string;
    currency: string;
    availability: OfferAvailability;
}
/** Internal-only. Never sent to the browser catalogue payload. */
export interface MerchantCommission {
    merchantId: string;
    network?: string;
    /** Basis points. Editorial score must not read this field. */
    commissionBps?: number;
}
export interface Offer {
    id: string;
    productId: string;
    merchantId: string;
    merchantName: string;
    region: RegionCode;
    href: string;
    label: string;
    price: Money;
    pricePerServing: Money;
    servingLabel: string;
    availability: OfferAvailability;
    sponsored: boolean;
}
export interface ScoreBreakdown {
    purity: number;
    evidence: number;
    value: number;
    usability?: number;
}
export interface CatalogProduct {
    id: string;
    slug: string;
    brandId: string;
    brandName: string;
    name: string;
    category: ProductCategory;
    description: string;
    ingredients: Array<{
        slug: string;
        name: string;
        dose?: string;
    }>;
    servingSize: string;
    servings: number;
    caffeineMg?: number | null;
    certifications: string[];
    testing: string;
    coaUrl?: string;
    score: number;
    scoreBreakdown: ScoreBreakdown;
    batchLabel?: string;
    specRows: Array<{
        label: string;
        value: string;
    }>;
    regionAvailability: RegionCode[];
    ritualIds: string[];
    images: Array<{
        src: string;
        alt: string;
        width?: number;
        height?: number;
    }>;
    tasteNotes?: string;
    usabilityNotes?: string;
    lastReviewedAt: string;
    reviewedBy?: string;
    relatedProductSlugs: string[];
    relatedIngredientSlugs: string[];
    relatedGuideSlugs: string[];
}
export interface ClaimCheckItem {
    id: string;
    brandClaim: string;
    claimType: string;
    evidenceSummary: string;
    evidenceLevel: EvidenceLevel;
    editorialNote: string;
    sources: SourceRef[];
    reviewedAt: string;
}
export interface GuideSection {
    id: string;
    heading: string;
    body: string;
}
export interface GuideFaq {
    q: string;
    a: string;
}
export interface GuideNomination {
    rank: number;
    label: string;
    productSlug: string;
}
export interface Guide {
    id: string;
    slug: string;
    title: string;
    kicker?: string;
    description: string;
    type: 'buyer' | 'explainer' | 'comparison';
    author: string;
    reviewedAt: string;
    readMinutes: number;
    region: RegionCode | 'BOTH';
    heroTone?: 'chlorophyll' | 'ultramarine' | 'ink' | 'tomato';
    sections: GuideSection[];
    methodology: string;
    nominations: GuideNomination[];
    productSlugs: string[];
    ingredientSlugs: string[];
    comparisonColumns: Array<{
        id: string;
        header: string;
    }>;
    comparisonRows: Array<{
        productSlug: string;
        values: Record<string, string>;
    }>;
    faqs: GuideFaq[];
    sources: SourceRef[];
    relatedGuideSlugs: string[];
    disclosure: string;
}
export interface Ritual {
    id: string;
    slug: string;
    name: string;
    timeLabel: string;
    mark: string;
    summary: string;
    hoverTone: 'acid' | 'tomato' | 'ultramarine' | 'purple' | 'chlorophyll' | 'paper';
    ingredientSlugs: string[];
    productSlugs: string[];
}
export interface RegionProfile {
    code: RegionCode;
    flag: string;
    name: string;
    currency: string;
    regulator: string;
    summary: string;
}
export declare const REGION_PROFILES: Record<RegionCode, RegionProfile>;
export declare function isRegionCode(value: string | null | undefined): value is RegionCode;
export declare function parseRegionCode(value: string | null | undefined, fallback?: RegionCode): RegionCode;
export declare function evidenceLabel(level: EvidenceLevel): string;
export declare function pickOfferForRegion(offers: Offer[], region: RegionCode): Offer | undefined;
export declare function formatCatalogueMoney(money: Money, locale?: string): string;
