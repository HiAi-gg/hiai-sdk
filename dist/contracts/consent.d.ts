/** Shared cookie-consent contract. UI duplicates the key names (no ui↔sdk dep). */
export declare const COOKIE_CONSENT_STORAGE_KEY: "cookie_consent_v1";
export declare const COOKIE_CONSENT_EVENT: "webs:cookie-consent";
export declare const COOKIE_CONSENT_VALUES: readonly ["accepted", "declined"];
export type CookieConsentValue = (typeof COOKIE_CONSENT_VALUES)[number];
export declare function isAnalyticsAllowed(value: string | null | undefined): boolean;
