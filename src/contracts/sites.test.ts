import { describe, expect, it } from 'bun:test';
import { ARTICLES_API_PREFIX, HOMEPAGE_BLOCKS_API_PREFIX, SITES_API_PREFIX } from './sites';
import { jsonLdWebSite } from './seo';
import { FORM_HONEYPOT_FIELD, FORM_CONSENT_FIELD } from './forms';
import { MEDIA_UPLOAD_MAX_BYTES, MEDIA_UPLOAD_PATH } from './media';

describe('sites / seo / form / media contracts', () => {
  it('keeps webs HTTP prefixes', () => {
    expect(SITES_API_PREFIX).toBe('/api/v1/sites');
    expect(HOMEPAGE_BLOCKS_API_PREFIX).toBe('/api/v1/homepage-blocks');
    expect(ARTICLES_API_PREFIX).toBe('/api/v1/articles');
    expect(MEDIA_UPLOAD_PATH).toBe('/api/v1/images/upload');
    expect(MEDIA_UPLOAD_MAX_BYTES).toBe(10 * 1024 * 1024);
  });

  it('uses the seeded honeypot and consent keys', () => {
    expect(FORM_HONEYPOT_FIELD).toBe('website_url');
    expect(FORM_CONSENT_FIELD).toBe('consent');
  });

  it('builds WebSite JSON-LD', () => {
    const ld = jsonLdWebSite({
      title: 'Studio',
      siteName: 'Studio',
      description: 'Work',
      canonical: 'https://studio.example',
    });
    expect(ld['@type']).toBe('WebSite');
    expect(ld.url).toBe('https://studio.example');
  });
});
