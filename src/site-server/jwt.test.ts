import { describe, expect, it } from 'bun:test';
import { signJWT, verifyJWT, validateApiKey } from './jwt';

describe('jwt', () => {
  const secret = 'test-secret-at-least-32-chars-long';

  it('roundtrips a payload', async () => {
    const token = await signJWT(
      { sub: '42', email: 'a@example.com', role: 'admin' },
      secret,
      '1h',
    );
    const payload = await verifyJWT(token, secret);
    expect(payload?.sub).toBe('42');
    expect(payload?.email).toBe('a@example.com');
    expect(payload?.role).toBe('admin');
    expect(payload?.iat).toBeGreaterThan(0);
    expect(payload?.exp).toBeGreaterThan(payload!.iat);
  });

  it('rejects a bad secret', async () => {
    const token = await signJWT({ sub: '1', email: 'a@example.com', role: 'user' }, secret);
    expect(await verifyJWT(token, 'other-secret-at-least-32-chars')).toBeNull();
  });

  it('timing-safe api key compare', () => {
    expect(validateApiKey('abc', 'abc')).toBe(true);
    expect(validateApiKey('abc', 'abd')).toBe(false);
    expect(validateApiKey(null, 'abc')).toBe(false);
  });
});
