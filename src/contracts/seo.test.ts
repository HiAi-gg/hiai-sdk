import { describe, expect, it } from 'bun:test';
import { jsonLdArticle, jsonLdNewsArticle, jsonLdBreadcrumbList, jsonLdFaqPage, jsonLdItemList, jsonLdOrganization, jsonLdProduct, jsonLdVideoGame, jsonLdWebSite, resolveCanonicalHost } from './seo';

describe('seo contract', () => {
  it('never canonicalizes localhost or LAN', () => {
    expect(
      resolveCanonicalHost({ siteDomain: 'community.example.com', requestHost: 'community.localhost' }),
    ).toBe('community.example.com');
    expect(
      resolveCanonicalHost({ siteDomain: null, requestHost: '127.0.0.1', fallback: 'community.example.com' }),
    ).toBe('community.example.com');
    expect(resolveCanonicalHost({ requestHost: 'community.localhost', fallback: 'example.com' })).toBe('example.com');
  });

  it('emits WebSite + Organization JSON-LD', () => {
    expect(jsonLdWebSite({ title: 'Community', canonical: 'https://community.example.com/' })['@type']).toBe('WebSite');
    expect(jsonLdOrganization({ name: 'Claude Community Algarve', url: 'https://community.example.com', email: 'hi@community.example.com' })['@type']).toBe(
      'Organization',
    );
    expect(jsonLdProduct({ name: 'Volcano', price: 41.99, currency: 'EUR', sku: 'HIR-VOLC-01' })['@type']).toBe('Product');
    expect(jsonLdArticle({ headline: 'Quiet games', author: 'Maya Lin' })['@type']).toBe('Article');
    expect(jsonLdNewsArticle({ headline: 'Factory dispatch', section: 'Humanoids' })['@type']).toBe('NewsArticle');
    expect(jsonLdVideoGame({ name: 'Chants of Sennaar', genre: 'Puzzle' })['@type']).toBe('VideoGame');
    expect(jsonLdBreadcrumbList([{ name: 'Home' }, { name: 'Guides' }])['@type']).toBe('BreadcrumbList');
    expect(jsonLdFaqPage([{ q: 'Wi-Fi or cellular?', a: 'Wi-Fi for most homes.' }])['@type']).toBe('FAQPage');
    expect(jsonLdItemList([{ name: 'iPad' }])['@type']).toBe('ItemList');
  });
});
