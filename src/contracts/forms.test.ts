import { describe, expect, it } from 'bun:test';
import {
  FORM_TYPES,
  FORMS_API_PREFIX,
  GOLDEN_CONTACT_SUBMIT,
  INQUIRY_PROJECT_TYPES,
  mapErrorCodeToI18nKey,
} from './forms';

describe('forms contract', () => {
  it('keeps the platform HTTP prefix and formType union', () => {
    expect(FORMS_API_PREFIX).toBe('/api/v1/forms');
    expect(FORM_TYPES).toEqual(['contact', 'inquiry', 'newsletter', 'booking', 'referral', 'tour_inquiry']);
  });

  it('golden contact payload matches @webs/ui ContactSubmitPayload fields', () => {
    expect(GOLDEN_CONTACT_SUBMIT).toMatchInlineSnapshot(`
      {
        "data": {
          "email": "alex@example.com",
          "message": "Hello from a new site.",
          "name": "Alex Rivera",
        },
        "formType": "contact",
        "lang": "en",
        "meta": {
          "referrer": "",
          "sourceUrl": "http://test.localhost/",
          "utm": {},
        },
        "siteSlug": "test",
        "variant": "default",
      }
    `);
    expect(Object.keys(GOLDEN_CONTACT_SUBMIT.data).sort()).toEqual(['email', 'message', 'name']);
  });

  it('ships studio inquiry projectType enum', () => {
    expect(INQUIRY_PROJECT_TYPES).toContain('saas');
    expect(INQUIRY_PROJECT_TYPES).toContain('ai_automation');
    expect(INQUIRY_PROJECT_TYPES).toHaveLength(12);
  });

  it('maps unknown error codes to the generic i18n key', () => {
    expect(mapErrorCodeToI18nKey('RATE_LIMITED')).toBe('forms.error.rate_limited');
    expect(mapErrorCodeToI18nKey('nope')).toBe('forms.error.server');
  });
});
