import { describe, expect, it } from 'bun:test';
import { createSiteAuth } from './auth-site';

describe('createSiteAuth', () => {
  it('throws without secret', async () => {
    await expect(
      createSiteAuth({
        db: {},
        schema: { user: {}, session: {}, account: {}, verification: {} },
        secret: '',
        baseURL: 'http://api.example.localhost',
        trustedOrigins: ['http://example.localhost'],
      }),
    ).rejects.toThrow(/BETTER_AUTH_SECRET/);
  });
});
