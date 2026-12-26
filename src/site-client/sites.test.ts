import { describe, expect, it, mock } from 'bun:test';
import { createWebsClient } from './create-client';

describe('createWebsClient sites + media', () => {
  it('GETs site and homepage blocks', async () => {
    const fetchMock = mock(async (url: string) => {
      if (String(url).includes('/api/v1/sites/studio')) {
        return new Response(JSON.stringify({ site: { id: 3, slug: 'studio', name: 'Studio' } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (String(url).includes('/homepage-blocks/site/3')) {
        return new Response(JSON.stringify({ blocks: [{ id: 1, type: 'hero' }] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('no', { status: 404 });
    }) as unknown as typeof fetch;

    const webs = createWebsClient({ siteSlug: 'studio', apiBase: 'http://api.webs.localhost', fetch: fetchMock });
    const site = await webs.sites.get();
    expect(site?.name).toBe('Studio');
    const blocks = await webs.sites.homepage(3);
    expect(blocks?.[0]?.type).toBe('hero');
  });

  it('loads studio-style copy, translations, pages, and related articles', async () => {
    const fetchMock = mock(async (url: string) => {
      const u = String(url);
      if (u.includes('/api/v1/site-content/site/studio')) {
        return new Response(JSON.stringify({ content: { hero_title: 'Studio' } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (u.includes('/api/v1/translations/ui/ru')) {
        return new Response(JSON.stringify({ translations: { 'studio.nav.services': 'Услуги' } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (u.includes('/api/v1/sites/studio/pages') && !u.includes('/pages/')) {
        return new Response(JSON.stringify({ pages: [{ slug: 'portfolio', is_published: true }] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (u.includes('/related')) {
        return new Response(JSON.stringify({ related: [{ slug: 'other', title: 'Other' }] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('no', { status: 404 });
    }) as unknown as typeof fetch;

    const webs = createWebsClient({ siteSlug: 'studio', apiBase: 'http://api.webs.localhost', fetch: fetchMock });
    expect((await webs.sites.copy('en')).content.hero_title).toBe('Studio');
    expect((await webs.sites.translations('ru'))['studio.nav.services']).toBe('Услуги');
    expect((await webs.sites.pages.list())[0]?.slug).toBe('portfolio');
    expect((await webs.articles.related('one'))[0]?.slug).toBe('other');
  });

  it('submits studio inquiry with projectType', async () => {
    let body = '';
    const fetchMock = mock(async (_url: string, init?: RequestInit) => {
      body = String(init?.body || '');
      return new Response(JSON.stringify({ success: true, requestId: 1, requestRef: 'lead_1' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as unknown as typeof fetch;
    const webs = createWebsClient({ siteSlug: 'studio', apiBase: 'http://api.example', fetch: fetchMock });
    const result = await webs.forms.submitInquiry({
      name: 'Ada',
      email: 'ada@example.com',
      message: 'Need a studio sprint.',
      projectType: 'saas',
      consent: 'true',
    });
    expect(result.success).toBe(true);
    expect(body).toContain('"projectType":"saas"');
    expect(body).not.toContain('"budget"');
  });

  it('rejects oversize media before fetch', async () => {
    const webs = createWebsClient({ siteSlug: 'studio', apiBase: 'http://api.example' });
    const file = new File([new Uint8Array(11 * 1024 * 1024)], 'big.png', { type: 'image/png' });
    const result = await webs.media.upload(file);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.code).toBe('TOO_LARGE');
  });
});
