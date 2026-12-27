/**
 * Canonical form / newsletter HTTP contract.
 * UI blocks stay in `@webs/ui` and must keep these field names.
 * Route lives on the platform API: GET/POST /api/v1/forms/*
 */
export declare const FORMS_API_PREFIX: "/api/v1/forms";
export declare const FORM_TYPES: readonly ["contact", "inquiry", "newsletter", "booking", "referral", "tour_inquiry"];
export type FormType = (typeof FORM_TYPES)[number];
/** Hidden field; server treats a filled value as a bot (silent success). */
export declare const FORM_HONEYPOT_FIELD: "website_url";
export declare const FORM_CONSENT_FIELD: "consent";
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
export declare const INQUIRY_PROJECT_TYPES: readonly ["ai_automation", "saas", "ecommerce", "mobile_app", "website", "ux_design", "web3", "branding", "marketing", "social_content", "producing", "other"];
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
export declare const FORM_ERROR_CODES: readonly ["MISSING_PARAMS", "SITE_NOT_FOUND", "FORM_NOT_CONFIGURED", "VALIDATION_FAILED", "RATE_LIMITED", "MAIL_DELIVERY_FAILED", "INTERNAL", "NETWORK", "UNKNOWN"];
export type FormErrorCode = (typeof FORM_ERROR_CODES)[number];
export declare function mapErrorCodeToI18nKey(code: string): string;
/** Golden request used in contract tests and README examples. */
export declare const GOLDEN_CONTACT_SUBMIT: FormSubmissionRequest;
