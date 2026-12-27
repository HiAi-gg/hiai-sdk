import { describe, expect, it } from 'bun:test';
import {
  MEDIA_API_PREFIX,
  MEDIA_CONTRACT,
  MEDIA_ENV_KEYS,
  MEDIA_OBJECT_PREFIX_DEFAULT,
  buildMediaObjectKey,
  buildMediaUrl,
} from './media';

describe('media contract', () => {
  it('matches the documented compose wiring', () => {
    expect(MEDIA_API_PREFIX).toBe('/api/v1/images');
    expect(MEDIA_OBJECT_PREFIX_DEFAULT).toBe('sites');
    expect(MEDIA_ENV_KEYS.origin).toBe('PUBLIC_MEDIA_ORIGIN');
    expect(Object.isFrozen(MEDIA_CONTRACT)).toBe(true);
  });

  it('builds object keys and public URLs', () => {
    expect(buildMediaObjectKey('test', 'hero.webp')).toBe('sites/test/hero.webp');
    expect(buildMediaUrl('/api/v1/images', 'sites/test/hero.webp')).toBe(
      '/api/v1/images/sites/test/hero.webp',
    );
  });
});
