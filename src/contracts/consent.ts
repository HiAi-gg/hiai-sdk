/** Shared cookie-consent contract. UI duplicates the key names (no ui↔sdk dep). */

export const COOKIE_CONSENT_STORAGE_KEY = 'cookie_consent_v1' as const;
export const COOKIE_CONSENT_EVENT = 'webs:cookie-consent' as const;

export const COOKIE_CONSENT_VALUES = ['accepted', 'declined'] as const;
export type CookieConsentValue = (typeof COOKIE_CONSENT_VALUES)[number];

export function isAnalyticsAllowed(value: string | null | undefined): boolean {
  return value === 'accepted' || value === 'all';
}
