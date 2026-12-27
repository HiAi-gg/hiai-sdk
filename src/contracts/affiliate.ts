/**
 * Affiliate / sponsored disclosure contracts.
 * Keep monetization state out of arbitrary page markup.
 */

export const AFFILIATE_API_PREFIX = '/api/v1/affiliate' as const;

export interface AffiliateLink {
  id: string;
  href: string;
  merchant: string;
  label?: string;
  sponsored?: boolean;
  disclosure?: string;
  expiresAt?: string | null;
}

export interface AffiliateClick {
  sessionId: string;
  destination: string;
  merchant?: string;
  slug?: string;
  productId?: string;
  merchantId?: string;
  region?: string;
  placement?: string;
  guideId?: string;
  ingredientId?: string;
  offerId?: string;
  retailerId?: string;
  sourcePage?: string;
  section?: string;
  campaign?: string;
}

export const AFFILIATE_PLACEMENTS = [
  'home_pick',
  'discover_row',
  'product_hero',
  'product_retailer',
  'guide_matrix',
  'guide_nomination',
  'ingredient_related',
  'search_hit',
  'stack_drawer',
  'sticky_bar',
  'look_hotspot',
  'look_alternative',
  'story_inline',
  'find_card',
  'brand_product',
  'feed_card',
] as const;
export type AffiliatePlacement = (typeof AFFILIATE_PLACEMENTS)[number];

export const DEFAULT_AFFILIATE_DISCLOSURE =
  'Links may earn a small affiliate commission at no extra cost to you. Recommendations stay independent.';

export const AFFILIATE_GO_PREFIX = '/go' as const;

export function isOfferExpired(expiresAt?: string | null, now = new Date()): boolean {
  if (!expiresAt) return false;
  const end = new Date(expiresAt);
  if (Number.isNaN(end.getTime())) return false;
  return end.getTime() <= now.getTime();
}
