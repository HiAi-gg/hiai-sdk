/**
 * Canonical form / newsletter HTTP contract.
 * UI blocks stay in `@webs/ui` and must keep these field names.
 * Route lives on the platform API: GET/POST /api/v1/forms/*
 */

export const FORMS_API_PREFIX = '/api/v1/forms' as const;

export const FORM_TYPES = ['contact', 'inquiry', 'newsletter', 'booking', 'referral', 'tour_inquiry'] as const;
export type FormType = (typeof FORM_TYPES)[number];

/** Hidden field; server treats a filled value as a bot (silent success). */
export const FORM_HONEYPOT_FIELD = 'website_url' as const;
export const FORM_CONSENT_FIELD = 'consent' as const;

export interface ContactSubmitPayload {
  name: string;
  email: string;
  message: string;
  phone?: string;
  consent?: string;
}

export interface NewsletterSubmitPayload {
  email: string;
}

export interface ReferralSubmitPayload {
  name: string;
  email: string;
  message: string;
  providerName?: string;
  relationship?: string;
  consent?: string;
}

/** Studio inquiry `projectType` values (form-inquiry.json). */
export const INQUIRY_PROJECT_TYPES = [
  'ai_automation',
  'saas',
  'ecommerce',
  'mobile_app',
  'website',
  'ux_design',
  'web3',
  'branding',
  'marketing',
  'social_content',
  'producing',
  'other',
] as const;
export type InquiryProjectType = (typeof INQUIRY_PROJECT_TYPES)[number];

export interface BookingSubmitPayload {
  name: string;
  email: string;
  phone?: string;
  checkIn?: string;
  checkOut?: string;
  adults?: number;
  children?: number;
  message?: string;
  consent?: string;
}

export interface InquirySubmitPayload {
  name: string;
  email: string;
  message: string;
  /** Studio budget bands (generic ProjectInquiryForm). */
  budget?: string;
  /** Croco.Team / studio need select (form-inquiry projectType). */
  projectType?: string;
  consent?: string;
}

export interface FormSubmitMeta {
  sourceUrl?: string;
  referrer?: string;
  utm?: Record<string, string>;
}

export interface FormSubmissionRequest {
  siteSlug: string;
  formType: FormType | (string & {});
  variant?: string;
  lang?: string;
  data: Record<string, string>;
  meta?: FormSubmitMeta;
}

export interface FormSubmissionSuccess {
  success: true;
  requestId: string | number;
  requestRef: string;
}

export interface FormSubmissionError {
  success: false;
  error: string;
  code: string;
  fieldErrors?: Record<string, string>;
}

export type FormSubmissionResult = FormSubmissionSuccess | FormSubmissionError;

export const FORM_ERROR_CODES = [
  'MISSING_PARAMS',
  'SITE_NOT_FOUND',
  'FORM_NOT_CONFIGURED',
  'VALIDATION_FAILED',
  'RATE_LIMITED',
  'MAIL_DELIVERY_FAILED',
  'INTERNAL',
  'NETWORK',
  'UNKNOWN',
] as const;

export type FormErrorCode = (typeof FORM_ERROR_CODES)[number];

export function mapErrorCodeToI18nKey(code: string): string {
  const map: Record<string, string> = {
    SITE_NOT_FOUND: 'forms.error.site_not_found',
    FORM_NOT_CONFIGURED: 'forms.error.form_not_configured',
    VALIDATION_FAILED: 'forms.error.validation_failed',
    RATE_LIMITED: 'forms.error.rate_limited',
    MAIL_DELIVERY_FAILED: 'forms.error.server',
    INTERNAL: 'forms.error.server',
    NETWORK: 'forms.error.network',
    UNKNOWN: 'forms.error.server',
    MISSING_PARAMS: 'forms.error.server',
  };
  return map[code] || 'forms.error.server';
}

/** Golden request used in contract tests and README examples. */
export const GOLDEN_CONTACT_SUBMIT: FormSubmissionRequest = Object.freeze({
  siteSlug: 'test',
  formType: 'contact',
  variant: 'default',
  lang: 'en',
  data: Object.freeze({
    name: 'Alex Rivera',
    email: 'alex@example.com',
    message: 'Hello from a new site.',
  }),
  meta: Object.freeze({
    sourceUrl: 'http://test.localhost/',
    referrer: '',
    utm: Object.freeze({}),
  }),
});
