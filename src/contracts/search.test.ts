import { describe, expect, it } from 'bun:test';
import { EMPTY_SEARCH_RESULT, SEARCH_API_PREFIX, SEARCH_HIT_TYPES } from './search';

describe('search contracts', () => {
  it('exposes a stable prefix and empty result', () => {
    expect(SEARCH_API_PREFIX).toBe('/api/v1/search');
    expect(EMPTY_SEARCH_RESULT.hits).toEqual([]);
    expect(SEARCH_HIT_TYPES).toContain('topic');
    expect(SEARCH_HIT_TYPES).toContain('provider');
    expect(SEARCH_HIT_TYPES).toContain('question');
    expect(SEARCH_HIT_TYPES).toContain('ingredient');
    expect(SEARCH_HIT_TYPES).toContain('guide');
    expect(SEARCH_HIT_TYPES).toContain('brand');
    expect(SEARCH_HIT_TYPES).toContain('project');
    expect(SEARCH_HIT_TYPES).toContain('robot');
    expect(SEARCH_HIT_TYPES).toContain('signal');
    expect(SEARCH_HIT_TYPES).toContain('look');
    expect(SEARCH_HIT_TYPES).toContain('story');
    expect(SEARCH_HIT_TYPES).toContain('city');
  });
});
