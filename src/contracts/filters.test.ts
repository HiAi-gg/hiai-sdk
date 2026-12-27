import { describe, expect, it } from 'bun:test';
import { filterList, parseFilterQuery, serializeFilterQuery, toggleFilterValue } from './filters';

const KEYS = ['mood', 'playtime', 'platform', 'q', 'sort'] as const;

describe('filter query serialization', () => {
  it('round-trips mood and platform lists', () => {
    const encoded = serializeFilterQuery({
      mood: ['cozy', 'dreamy'],
      platform: 'steam-deck',
      q: 'rainy',
    });
    expect(encoded).toContain('mood=cozy%2Cdreamy');
    expect(encoded).toContain('platform=steam-deck');
    const parsed = parseFilterQuery(encoded, KEYS);
    expect(parsed.mood).toEqual(['cozy', 'dreamy']);
    expect(parsed.platform).toBe('steam-deck');
    expect(parsed.q).toBe('rainy');
  });

  it('omits all / empty values', () => {
    expect(serializeFilterQuery({ mood: 'all', playtime: '' })).toBe('');
  });

  it('toggles multi-select chips', () => {
    expect(toggleFilterValue('all', 'cozy')).toBe('cozy');
    expect(toggleFilterValue('cozy', 'dreamy')).toEqual(['cozy', 'dreamy']);
    expect(toggleFilterValue(['cozy', 'dreamy'], 'cozy')).toBe('dreamy');
    expect(toggleFilterValue('dreamy', 'all')).toBe('all');
    expect(filterList('all')).toEqual([]);
  });
});
