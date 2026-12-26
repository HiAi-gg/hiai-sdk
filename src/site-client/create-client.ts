import {
  FORM_CONSENT_FIELD,
  FORM_HONEYPOT_FIELD,
  type BookingSubmitPayload,
  type ContactSubmitPayload,
  type FormSubmissionRequest,
  type FormSubmissionResult,
  type InquirySubmitPayload,
  type NewsletterSubmitPayload,
  type ReferralSubmitPayload,
} from '../contracts/forms';
import { validateBrowserTourInquiry, type TourInquiryPayload } from '../contracts/travel';
import { adaptLegacySiteId } from '../contracts/bindings';
import { STUDIO_SITES_API_PREFIX } from '../contracts/studio';
import { SITES_API_PREFIX } from '../contracts/sites';
import { MEDIA_API_PREFIX, buildMediaUrl } from '../contracts/media';
import { getFormSchema, submitForm } from './forms';
import { uploadMedia } from './media';
import {
  getArticle,
  getCustomPage,
  getSite,
  getSiteCopy,
  getStructuredContent,
  getUiTranslations,
  listArticles,
  listCustomPages,
  listHomepageBlocks,
  listRelatedArticles,
} from './sites';
import { getSession, loadAuthClient, signInEmail, signOut, signUpEmail } from './auth';
import {
  trackAddToCart,
  trackArticleOpened,
  trackBeginCheckout,
  trackEvent,
  trackLead,
  trackNewsletterSubmitted,
  trackPageView,
  trackPartnerCtaClicked,
  trackProviderOpened,
  trackProviderReferralSubmitted,
  trackRecommendationViewed,
  trackRemoveFromCart,
  trackSearch,
  trackSelectProduct,
  trackTopicSelected,
  trackViewCollection,
  trackViewProduct,
  type AnalyticsItem,
} from './analytics';
import { createCommerceClient } from './commerce';
import { createPassportClient } from './passport';
import { querySearch } from './search';

export interface CreateWebsClientOptions {
  siteSlug: string;
  apiBase: string;
  fetch?: typeof fetch;
  mediaOrigin?: string;
  /** Accepts legacy numeric IDs or string IDs (UUID / leading-zero IDs like `"007"`). */
  siteId?: number | string;
  /** `'v1'` (default, `/api/v1/sites`) or `'studio'` (`/api/sites`). */
  apiMode?: 'v1' | 'studio';
}

function asEmail(payload: NewsletterSubmitPayload | string): string {
  return typeof payload === 'string' ? payload : payload.email;
}

export function createWebsClient(opts: CreateWebsClientOptions) {
  const fetchImpl = opts.fetch ?? globalThis.fetch;
  const formsOpts = { apiBase: opts.apiBase, fetch: fetchImpl };
  const mediaOrigin = (opts.mediaOrigin ?? `${opts.apiBase.replace(/\/+$/, '')}${MEDIA_API_PREFIX}`).replace(
    /\/+$/,
    '',
  );

  return {
    siteSlug: opts.siteSlug,
    apiBase: opts.apiBase,
    siteId: opts.siteId !== undefined ? adaptLegacySiteId(opts.siteId) : undefined,
    sitesApiPrefix: opts.apiMode === 'studio' ? STUDIO_SITES_API_PREFIX : SITES_API_PREFIX,
    forms: {
      submit(req: Omit<FormSubmissionRequest, 'siteSlug'> & { siteSlug?: string }): Promise<FormSubmissionResult> {
        return submitForm({ ...req, siteSlug: req.siteSlug ?? opts.siteSlug }, formsOpts);
      },
      submitContact(payload: ContactSubmitPayload & { honeypot?: string }, extra?: { lang?: string; variant?: string }) {
        const data: Record<string, string> = {
          name: payload.name,
          email: payload.email,
          message: payload.message,
          [FORM_HONEYPOT_FIELD]: payload.honeypot ?? '',
        };
        if (payload.phone) data.phone = payload.phone;
        if (payload.consent) data[FORM_CONSENT_FIELD] = payload.consent;
        return submitForm(
          {
            siteSlug: opts.siteSlug,
            formType: 'contact',
            lang: extra?.lang,
            variant: extra?.variant,
            data,
          },
          formsOpts,
        );
      },
      submitInquiry(payload: InquirySubmitPayload, extra?: { lang?: string; variant?: string }) {
        const data: Record<string, string> = {
          name: payload.name,
          email: payload.email,
          message: payload.message,
        };
        if (payload.budget) data.budget = payload.budget;
        if (payload.projectType) data.projectType = payload.projectType;
        if (payload.consent) data[FORM_CONSENT_FIELD] = payload.consent;
        return submitForm(
          {
            siteSlug: opts.siteSlug,
            formType: 'inquiry',
            lang: extra?.lang,
            variant: extra?.variant,
            data,
          },
          formsOpts,
        );
      },
      submitNewsletter(payload: NewsletterSubmitPayload | string, extra?: { lang?: string; variant?: string }) {
        return submitForm(
          {
            siteSlug: opts.siteSlug,
            formType: 'newsletter',
            lang: extra?.lang,
            variant: extra?.variant,
            data: { email: asEmail(payload) },
          },
          formsOpts,
        );
      },
      submitReferral(payload: ReferralSubmitPayload, extra?: { lang?: string; variant?: string }) {
        const data: Record<string, string> = {
          name: payload.name,
          email: payload.email,
          message: payload.message,
        };
        if (payload.providerName) data.providerName = payload.providerName;
        if (payload.relationship) data.relationship = payload.relationship;
        if (payload.consent) data[FORM_CONSENT_FIELD] = payload.consent;
        return submitForm(
          {
            siteSlug: opts.siteSlug,
            formType: 'referral',
            lang: extra?.lang,
            variant: extra?.variant,
            data,
          },
          formsOpts,
        );
      },
      submitBooking(payload: BookingSubmitPayload, extra?: { lang?: string; variant?: string }) {
        return submitForm(
          {
            siteSlug: opts.siteSlug,
            formType: 'booking',
            lang: extra?.lang,
            variant: extra?.variant,
            data: {
              name: payload.name,
              email: payload.email,
              phone: payload.phone ?? '',
              checkIn: payload.checkIn ?? '',
              checkOut: payload.checkOut ?? '',
              adults: String(payload.adults ?? 1),
              children: String(payload.children ?? 0),
              message: payload.message ?? '',
              guestName: payload.name,
              guestEmail: payload.email,
              consent: payload.consent ?? 'true',
            },
          },
          formsOpts,
        );
      },
      submitTourInquiry(
        payload: TourInquiryPayload | Record<string, unknown>,
        extra?: { lang?: string; variant?: string; eventId?: string },
      ) {
        const clean = validateBrowserTourInquiry(payload);
        const data: Record<string, string> = {
          tourId: clean.tourId,
          tourTitle: clean.tourTitle,
          adults: String(clean.adults),
          children: String(clean.children),
          name: clean.name,
          channel: clean.channel,
          source: clean.source,
          locale: clean.locale,
          marketingConsent: String(clean.marketingConsent),
        };
        if (clean.dateFrom) data.dateFrom = clean.dateFrom;
        if (clean.dateTo) data.dateTo = clean.dateTo;
        if (clean.phone) data.phone = clean.phone;
        if (clean.email) data.email = clean.email;
        if (clean.notes) data.notes = clean.notes;
        if (extra?.eventId) data.eventId = extra.eventId;
        return submitForm(
          {
            siteSlug: opts.siteSlug,
            formType: 'tour_inquiry',
            lang: extra?.lang ?? clean.locale,
            variant: extra?.variant,
            data,
          },
          formsOpts,
        );
      },
      getSchema(formType: string, variant?: string) {
        return getFormSchema({
          ...formsOpts,
          siteSlug: opts.siteSlug,
          formType,
          variant,
        });
      },
    },
    sites: {
      get(slug = opts.siteSlug) {
        return getSite(slug, formsOpts);
      },
      homepage(siteId: number | string, lang?: string) {
        return listHomepageBlocks(siteId, { ...formsOpts, lang });
      },
      pages: {
        list() {
          return listCustomPages(opts.siteSlug, formsOpts);
        },
        get(pageSlug: string, lang?: string) {
          return getCustomPage(opts.siteSlug, pageSlug, { ...formsOpts, lang });
        },
      },
      copy(lang?: string) {
        return getSiteCopy(opts.siteSlug, { ...formsOpts, lang });
      },
      structured(key: string, lang?: string) {
        return getStructuredContent(opts.siteSlug, key, { ...formsOpts, lang });
      },
      translations(lang: string) {
        return getUiTranslations(lang, { ...formsOpts, siteSlug: opts.siteSlug });
      },
    },
    articles: {
      list(extra?: { page?: number; limit?: number; language?: string }) {
        return listArticles(opts.siteSlug, { ...formsOpts, ...extra });
      },
      get(articleSlug: string, language?: string) {
        return getArticle(opts.siteSlug, articleSlug, { ...formsOpts, language });
      },
      related(articleSlug: string, extra?: { language?: string; limit?: number }) {
        return listRelatedArticles(opts.siteSlug, articleSlug, { ...formsOpts, ...extra });
      },
    },
    media: {
      url(objectKey: string) {
        return buildMediaUrl(mediaOrigin, objectKey);
      },
      upload(file: File, extra?: { siteId?: string | number; articleId?: string | number }) {
        return uploadMedia(file, {
          apiBase: opts.apiBase,
          fetch: fetchImpl,
          siteSlug: opts.siteSlug,
          siteId: extra?.siteId ?? opts.siteId,
          articleId: extra?.articleId,
        });
      },
    },
    auth: {
      createClient() {
        return loadAuthClient(opts.apiBase);
      },
      signInEmail(payload: { email: string; password: string }) {
        return signInEmail(opts.apiBase, payload);
      },
      signUpEmail(payload: { email: string; password: string; name?: string }) {
        return signUpEmail(opts.apiBase, payload);
      },
      signOut() {
        return signOut(opts.apiBase);
      },
      session() {
        return getSession(opts.apiBase);
      },
    },
    checkout: {
      redirect(url: string) {
        if (typeof window !== 'undefined') window.location.assign(url);
      },
    },
    commerce: createCommerceClient({
      apiBase: opts.apiBase,
      fetch: fetchImpl,
      siteSlug: opts.siteSlug,
    }),
    search: {
      query(input: { q: string; types?: Array<'product' | 'collection' | 'article' | 'page' | 'category' | 'topic' | 'question' | 'provider'>; page?: number; limit?: number }) {
        return querySearch(input, formsOpts);
      },
    },
    passport: createPassportClient({
      apiBase: opts.apiBase,
      fetch: fetchImpl,
    }),
    analytics: {
      lead(formName?: string) {
        trackLead({ siteName: opts.siteSlug, formName });
      },
      event(name: string, extra?: { source?: string; form_name?: string }) {
        trackEvent(name, { site_name: opts.siteSlug, ...extra });
      },
      pageView() {
        trackPageView({ site_name: opts.siteSlug });
      },
      viewProduct(item: AnalyticsItem) {
        trackViewProduct(item, { site_name: opts.siteSlug });
      },
      viewCollection(slug: string) {
        trackViewCollection(slug, { site_name: opts.siteSlug });
      },
      search(query: string) {
        trackSearch(query, { site_name: opts.siteSlug });
      },
      selectProduct(item: AnalyticsItem) {
        trackSelectProduct(item, { site_name: opts.siteSlug });
      },
      addToCart(item: AnalyticsItem) {
        trackAddToCart(item, { site_name: opts.siteSlug });
      },
      removeFromCart(item: AnalyticsItem) {
        trackRemoveFromCart(item, { site_name: opts.siteSlug });
      },
      beginCheckout() {
        trackBeginCheckout({ site_name: opts.siteSlug });
      },
      articleOpened(slug: string) {
        trackArticleOpened(slug, { site_name: opts.siteSlug });
      },
      topicSelected(slug: string) {
        trackTopicSelected(slug, { site_name: opts.siteSlug });
      },
      recommendationViewed(slug: string) {
        trackRecommendationViewed(slug, { site_name: opts.siteSlug });
      },
      partnerCta(item: AnalyticsItem) {
        trackPartnerCtaClicked(item, { site_name: opts.siteSlug });
      },
      providerOpened(slug: string) {
        trackProviderOpened(slug, { site_name: opts.siteSlug });
      },
      providerReferral(slug: string) {
        trackProviderReferralSubmitted(slug, { site_name: opts.siteSlug });
      },
      newsletterSubmitted() {
        trackNewsletterSubmitted({ site_name: opts.siteSlug });
      },
    },
  };
}

export type WebsClient = ReturnType<typeof createWebsClient>;
