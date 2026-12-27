import { describe, expect, it, mock } from 'bun:test';
import { GOLDEN_CONTACT_SUBMIT } from '../contracts/forms';
import { createWebsClient } from './create-client';
import { submitForm } from './forms';

describe('createWebsClient forms', () => {
  it('POSTs contact / newsletter / inquiry to /api/v1/forms/submit', async () => {
    const calls: Array<{ url: string; body: unknown }> = [];
    const fetchMock = mock(async (url: string, init?: RequestInit) => {
      calls.push({ url, body: JSON.parse(String(init?.body)) });
      return new Response(JSON.stringify({ success: true, requestId: 12, requestRef: 'WEBS-TEST' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as unknown as typeof fetch;

    const webs = createWebsClient({
      siteSlug: 'mysite',
      apiBase: 'http://api.webs.localhost',
      fetch: fetchMock,
    });

    const contact = await webs.forms.submitContact({
      name: 'Alex Rivera',
      email: 'alex@example.com',
      message: 'Hello',
    });
    const newsletter = await webs.forms.submitNewsletter('alex@example.com');
    const inquiry = await webs.forms.submitInquiry({
      name: 'Alex',
      email: 'alex@example.com',
      budget: '$5k - $10k',
      message: 'Need a landing',
    });

    expect(contact).toEqual({ success: true, requestId: 12, requestRef: 'WEBS-TEST' });
    expect(newsletter.success).toBe(true);
    expect(inquiry.success).toBe(true);
    expect(calls.map((c) => (c.body as { formType: string }).formType)).toEqual([
      'contact',
      'newsletter',
      'inquiry',
    ]);
    expect(calls[0]?.url).toBe('http://api.webs.localhost/api/v1/forms/submit');
    expect((calls[1]?.body as { data: { email: string } }).data.email).toBe('alex@example.com');
  });

  it('returns NETWORK on fetch failure', async () => {
    const fetchMock = mock(async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;
    const result = await submitForm(GOLDEN_CONTACT_SUBMIT, {
      apiBase: 'http://api.example',
      fetch: fetchMock,
    });
    expect(result).toEqual({
      success: false,
      error: 'Network error. Please try again.',
      code: 'NETWORK',
    });
  });
});
