import { describe, expect, it } from 'bun:test';
import {
  PASSPORT_API_PREFIX,
  PASSPORT_ANALYTICS_EVENTS,
  clampScore,
  confirmedVisitSignal,
  isAffiliateClickVisitSignal,
  sanitizePassportText,
  worldPercent,
} from './passport';
import { clampScore as clampScoreFromIndex } from './index';

describe('passport contract', () => {
  it('keeps visits under /api/v1/passport', () => {
    expect(PASSPORT_API_PREFIX).toBe('/api/v1/passport');
    expect(PASSPORT_ANALYTICS_EVENTS).toContain('passport_opened');
    expect(PASSPORT_ANALYTICS_EVENTS).toContain('poll_voted');
  });

  it('re-exports clampScore from @webs/sdk/contracts', () => {
    expect(clampScoreFromIndex(9.44)).toBe(9.4);
  });

  it('clamps 0–10 scores to one decimal', () => {
    expect(clampScore(9.44)).toBe(9.4);
    expect(clampScore(12)).toBe(10);
    expect(clampScore(-1)).toBe(0);
  });

  it('does not treat affiliate clicks as visits', () => {
    expect(isAffiliateClickVisitSignal('affiliate_click')).toBe(true);
    expect(confirmedVisitSignal('affiliate_click')).toBe(false);
  });

  it('sanitizes user notes', () => {
    expect(sanitizePassportText('<b>hi</b> there')).toBe('hi there');
  });

  it('treats world percent as playful coverage', () => {
    expect(worldPercent(0)).toBe(0);
    expect(worldPercent(195)).toBe(100);
  });
});
