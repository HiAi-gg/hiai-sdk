export declare const COMMERCE_ANALYTICS_EVENTS: readonly ["page_view", "view_product", "view_collection", "search", "select_product", "add_to_cart", "remove_from_cart", "begin_checkout", "newsletter_signup", "contact_submit", "generate_lead"];
export declare const EDITORIAL_ANALYTICS_EVENTS: readonly ["article_opened", "article_open", "article_read_25", "article_read_50", "article_read_75", "article_complete", "source_open", "share", "filter_change", "search_result_open", "project_open", "topic_open", "signal_open", "topic_selected", "search_submitted", "recommendation_viewed", "partner_cta_clicked", "provider_opened", "provider_referral_submitted", "newsletter_submitted"];
export declare const PASSPORT_ANALYTICS_EVENTS: readonly ["passport_opened", "passport_location_added", "passport_location_edited", "passport_location_removed", "passport_year_changed", "city_scored", "country_scored", "passport_share_started", "passport_share_generated", "passport_share_opened", "poll_created", "poll_opened", "poll_voted", "booking_visit_suggested", "booking_visit_confirmed"];
export declare const CATALOGUE_ANALYTICS_EVENTS: readonly ["search_used", "ingredient_viewed", "guide_viewed", "product_viewed", "region_changed", "affiliate_clicked", "comparison_opened", "product_saved", "newsletter_started", "newsletter_subscribed"];
export declare const DISCOVERY_ANALYTICS_EVENTS: readonly ["discovery_item_impression", "discovery_item_open", "product_view", "brand_view", "look_view", "story_view", "save", "unsave", "affiliate_click", "search", "filter_apply", "collection_open", "alternative_open", "share"];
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
/** GA4/GTM lead — Community homepage list, studio contact, hiai forms. Consent-gated. */
export declare function trackLead(input: {
    siteName: string;
    formName?: string;
}): void;
export declare function trackEvent(event: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackPageView(extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackViewProduct(item: AnalyticsItem, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackViewCollection(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackSearch(query: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackSelectProduct(item: AnalyticsItem, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackAddToCart(item: AnalyticsItem, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackRemoveFromCart(item: AnalyticsItem, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackBeginCheckout(extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackArticleOpened(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackArticleRead(slug: string, pct: 25 | 50 | 75 | 100, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackSourceOpen(url: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackShare(channel: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackFilterChange(key: string, value: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackSearchResultOpen(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackProjectOpen(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackTopicOpen(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackSignalOpen(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackTopicSelected(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackRecommendationViewed(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackPartnerCtaClicked(item: AnalyticsItem, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackProviderOpened(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackProviderReferralSubmitted(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackNewsletterSubmitted(extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackIngredientViewed(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackGuideViewed(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackProductViewed(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackRegionChanged(region: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackAffiliateClicked(input: {
    productId?: string;
    merchantId?: string;
    region?: string;
    placement?: string;
    guideId?: string;
    ingredientId?: string;
    offerId?: string;
    sourcePage?: string;
}): void;
export declare function trackDiscovery(event: DiscoveryAnalyticsEvent, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackComparisonOpened(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackProductSaved(slug: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackSearchUsed(query: string, extra?: Omit<AnalyticsEvent, 'event'>): void;
export declare function trackNewsletterStarted(extra?: Omit<AnalyticsEvent, 'event'>): void;
