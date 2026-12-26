import { describe, expect, it } from 'bun:test';
import { COOKIE_CONSENT_STORAGE_KEY, isAnalyticsAllowed } from './consent';

describe('cookie consent contract', () => {
  it('uses the v1 storage key', () => {
    expect(COOKIE_CONSENT_STORAGE_KEY).toBe('cookie_consent_v1');
  });

  it('allows analytics only for accepted/all', () => {
    expect(isAnalyticsAllowed('accepted')).toBe(true);
    expect(isAnalyticsAllowed('all')).toBe(true);
    expect(isAnalyticsAllowed('declined')).toBe(false);
    expect(isAnalyticsAllowed('essential')).toBe(false);
    expect(isAnalyticsAllowed(null)).toBe(false);
  });
});
