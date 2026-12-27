import { describe, expect, it } from 'bun:test';
import { resolveAuthBaseURL } from './auth';

describe('resolveAuthBaseURL', () => {
  it('appends /api/auth to a host-only API origin', () => {
    expect(resolveAuthBaseURL('http://api.webs.localhost')).toBe('http://api.webs.localhost/api/auth');
  });

  it('appends /api/auth after a SvelteKit paths.base prefix', () => {
    expect(resolveAuthBaseURL('https://app.example.com/portal')).toBe(
      'https://app.example.com/portal/api/auth',
    );
  });

  it('does not double-append when the mount is already present', () => {
    expect(resolveAuthBaseURL('https://app.example.com/portal/api/auth')).toBe(
      'https://app.example.com/portal/api/auth',
    );
    expect(resolveAuthBaseURL('http://api.webs.localhost/api/auth/')).toBe(
      'http://api.webs.localhost/api/auth',
    );
  });

  it('prefixes window.origin for path-only bases', () => {
    const previous = globalThis.window;
    // @ts-expect-error test stub
    globalThis.window = { location: { origin: 'https://app.example.com' } };
    try {
      expect(resolveAuthBaseURL('/portal')).toBe('https://app.example.com/portal/api/auth');
    } finally {
      if (previous === undefined) {
        // @ts-expect-error restore missing window
        delete globalThis.window;
      } else {
        globalThis.window = previous;
      }
    }
  });
});
