import { describe, expect, it } from 'bun:test';
import { DEFAULT_AFFILIATE_DISCLOSURE, isOfferExpired } from './affiliate';

describe('affiliate contract', () => {
  it('exposes a default disclosure', () => {
    expect(DEFAULT_AFFILIATE_DISCLOSURE.toLowerCase()).toContain('affiliate');
  });

  it('detects expired offers', () => {
    expect(isOfferExpired(null)).toBe(false);
    expect(isOfferExpired('1999-01-01T00:00:00.000Z', new Date('2026-09-01'))).toBe(true);
    expect(isOfferExpired('2099-01-01T00:00:00.000Z', new Date('2026-09-01'))).toBe(false);
  });
});
