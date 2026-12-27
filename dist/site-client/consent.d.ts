import { type CookieConsentValue } from '../contracts/consent';
export declare function readCookieConsent(): CookieConsentValue | null;
export declare function writeCookieConsent(value: CookieConsentValue): void;
export declare function analyticsConsentGranted(): boolean;
