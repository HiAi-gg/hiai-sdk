import {
  COOKIE_CONSENT_EVENT,
  COOKIE_CONSENT_STORAGE_KEY,
  isAnalyticsAllowed,
  type CookieConsentValue,
} from '../contracts/consent';

export function readCookieConsent(): CookieConsentValue | null {
  if (typeof localStorage === 'undefined') return null;
  const raw = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
  if (raw === 'accepted' || raw === 'all') return 'accepted';
  if (raw === 'declined' || raw === 'essential') return 'declined';
  return null;
}

export function writeCookieConsent(value: CookieConsentValue): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, value);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_EVENT, { detail: { value } }));
  }
}

export function analyticsConsentGranted(): boolean {
  return isAnalyticsAllowed(readCookieConsent());
}
