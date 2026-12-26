import { analyticsConsentGranted } from './consent';

export const COMMERCE_ANALYTICS_EVENTS = [
  'page_view',
  'view_product',
  'view_collection',
  'search',
  'select_product',
  'add_to_cart',
  'remove_from_cart',
  'begin_checkout',
  'newsletter_signup',
  'contact_submit',
  'generate_lead',
] as const;

export const EDITORIAL_ANALYTICS_EVENTS = [
  'article_opened',
  'article_open',
  'article_read_25',
  'article_read_50',
  'article_read_75',
  'article_complete',
  'source_open',
  'share',
  'filter_change',
  'search_result_open',
  'project_open',
  'topic_open',
  'signal_open',
  'topic_selected',
  'search_submitted',
  'recommendation_viewed',
  'partner_cta_clicked',
  'provider_opened',
  'provider_referral_submitted',
  'newsletter_submitted',
] as const;

export const PASSPORT_ANALYTICS_EVENTS = [
  'passport_opened',
  'passport_location_added',
  'passport_location_edited',
  'passport_location_removed',
  'passport_year_changed',
  'city_scored',
  'country_scored',
  'passport_share_started',
  'passport_share_generated',
  'passport_share_opened',
  'poll_created',
  'poll_opened',
  'poll_voted',
  'booking_visit_suggested',
  'booking_visit_confirmed',
] as const;

export const CATALOGUE_ANALYTICS_EVENTS = [
  'search_used',
  'ingredient_viewed',
  'guide_viewed',
  'product_viewed',
  'region_changed',
  'affiliate_clicked',
  'comparison_opened',
  'product_saved',
  'newsletter_started',
  'newsletter_subscribed',
] as const;

export const DISCOVERY_ANALYTICS_EVENTS = [
  'discovery_item_impression',
  'discovery_item_open',
  'product_view',
  'brand_view',
  'look_view',
  'story_view',
  'save',
  'unsave',
  'affiliate_click',
  'search',
  'filter_apply',
  'collection_open',
  'alternative_open',
  'share',
] as const;

export type CommerceAnalyticsEvent = (typeof COMMERCE_ANALYTICS_EVENTS)[number];
export type EditorialAnalyticsEvent = (typeof EDITORIAL_ANALYTICS_EVENTS)[number];
export type CatalogueAnalyticsEvent = (typeof CATALOGUE_ANALYTICS_EVENTS)[number];
export type DiscoveryAnalyticsEvent = (typeof DISCOVERY_ANALYTICS_EVENTS)[number];

export interface AnalyticsItem {
  item_id: string;
  item_name?: string;
  item_variant?: string;
  item_category?: string;
  price?: string;
  quantity?: string;
}

export interface AnalyticsEvent {
  event: string;
  site_name?: string;
  form_name?: string;
  source?: string;
  [key: string]: string | undefined;
}

function push(payload: AnalyticsEvent): void {
  if (typeof window === 'undefined') return;
  if (!analyticsConsentGranted()) return;
  try {
    const w = window as Window & { dataLayer?: Record<string, unknown>[] };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({
      page_location: window.location.href,
      page_path: window.location.pathname,
      page_title: document.title,
      ...payload,
    });
  } catch {
    /* ignore */
  }
}

/** GA4/GTM lead — Community homepage list, studio contact, hiai forms. Consent-gated. */
export function trackLead(input: { siteName: string; formName?: string }): void {
  push({
    event: 'generate_lead',
    site_name: input.siteName,
    form_name: input.formName || 'contact_form',
  });
}

export function trackEvent(event: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  push({ event, ...extra });
}

function stringifyItem(item: AnalyticsItem): Record<string, string> {
  const out: Record<string, string> = { item_id: item.item_id };
  if (item.item_name) out.item_name = item.item_name;
  if (item.item_variant) out.item_variant = item.item_variant;
  if (item.item_category) out.item_category = item.item_category;
  if (item.price) out.price = item.price;
  if (item.quantity) out.quantity = item.quantity;
  return out;
}

export function trackPageView(extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('page_view', extra);
}

export function trackViewProduct(item: AnalyticsItem, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('view_product', { ...stringifyItem(item), ...extra });
}

export function trackViewCollection(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('view_collection', { item_id: slug, ...extra });
}

export function trackSearch(query: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('search', { search_term: query, ...extra });
}

export function trackSelectProduct(item: AnalyticsItem, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('select_product', { ...stringifyItem(item), ...extra });
}

export function trackAddToCart(item: AnalyticsItem, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('add_to_cart', { ...stringifyItem(item), ...extra });
}

export function trackRemoveFromCart(item: AnalyticsItem, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('remove_from_cart', { ...stringifyItem(item), ...extra });
}

export function trackBeginCheckout(extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('begin_checkout', extra);
}

export function trackArticleOpened(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('article_opened', { item_id: slug, ...extra });
  trackEvent('article_open', { item_id: slug, ...extra });
}

export function trackArticleRead(slug: string, pct: 25 | 50 | 75 | 100, extra?: Omit<AnalyticsEvent, 'event'>): void {
  const event = pct === 100 ? 'article_complete' : `article_read_${pct}`;
  trackEvent(event, { item_id: slug, ...extra });
}

export function trackSourceOpen(url: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('source_open', { item_id: url, ...extra });
}

export function trackShare(channel: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('share', { source: channel, ...extra });
}

export function trackFilterChange(key: string, value: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('filter_change', { item_id: key, item_variant: value, ...extra });
}

export function trackSearchResultOpen(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('search_result_open', { item_id: slug, ...extra });
}

export function trackProjectOpen(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('project_open', { item_id: slug, ...extra });
}

export function trackTopicOpen(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('topic_open', { item_id: slug, ...extra });
}

export function trackSignalOpen(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('signal_open', { item_id: slug, ...extra });
}

export function trackTopicSelected(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('topic_selected', { item_id: slug, ...extra });
}

export function trackRecommendationViewed(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('recommendation_viewed', { item_id: slug, ...extra });
}

export function trackPartnerCtaClicked(item: AnalyticsItem, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('partner_cta_clicked', { ...stringifyItem(item), ...extra });
}

export function trackProviderOpened(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('provider_opened', { item_id: slug, ...extra });
}

export function trackProviderReferralSubmitted(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('provider_referral_submitted', { item_id: slug, ...extra });
}

export function trackNewsletterSubmitted(extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('newsletter_submitted', extra);
}

export function trackIngredientViewed(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('ingredient_viewed', { item_id: slug, ...extra });
}

export function trackGuideViewed(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('guide_viewed', { item_id: slug, ...extra });
}

export function trackProductViewed(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('product_viewed', { item_id: slug, ...extra });
}

export function trackRegionChanged(region: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('region_changed', { region, ...extra });
}

export function trackAffiliateClicked(input: {
  productId?: string;
  merchantId?: string;
  region?: string;
  placement?: string;
  guideId?: string;
  ingredientId?: string;
  offerId?: string;
  sourcePage?: string;
}): void {
  trackEvent('affiliate_clicked', {
    item_id: input.productId,
    merchant: input.merchantId,
    region: input.region,
    placement: input.placement,
    guide_id: input.guideId,
    ingredient_id: input.ingredientId,
    offer_id: input.offerId,
    source: input.sourcePage,
  });
  trackEvent('affiliate_click', {
    item_id: input.productId,
    merchant: input.merchantId,
    placement: input.placement,
    offer_id: input.offerId,
  });
}

export function trackDiscovery(event: DiscoveryAnalyticsEvent, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent(event, extra);
}

export function trackComparisonOpened(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('comparison_opened', { item_id: slug, ...extra });
}

export function trackProductSaved(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('product_saved', { item_id: slug, ...extra });
}

export function trackSearchUsed(query: string, extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('search_used', { search_term: query, ...extra });
}

export function trackNewsletterStarted(extra?: Omit<AnalyticsEvent, 'event'>): void {
  trackEvent('newsletter_started', extra);
}
