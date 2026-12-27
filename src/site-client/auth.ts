import type { AuthSessionUser, SignInEmailPayload, SignUpEmailPayload } from '../contracts/auth';

const AUTH_PATH = '/api/auth';

function withAuthPath(url: string): string {
  const trimmed = url.replace(/\/+$/, '');
  if (!trimmed) return AUTH_PATH;
  if (trimmed === AUTH_PATH || trimmed.endsWith(AUTH_PATH)) return trimmed;
  return `${trimmed}${AUTH_PATH}`;
}

/**
 * Better Auth `createAuthClient` needs an absolute URL whose path is the auth
 * mount (`/api/auth`). `withPath` skips appending that mount when the URL
 * already has a pathname (kit `paths.base`, e.g. `/portal`), which otherwise
 * posts to `{origin}{base}/sign-in/email` and 404s.
 */
export function resolveAuthBaseURL(baseURL: string): string {
  const trimmed = String(baseURL || '').trim().replace(/\/+$/, '');
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)) return withAuthPath(trimmed);
  const path = trimmed ? (trimmed.startsWith('/') ? trimmed : `/${trimmed}`) : '';
  if (typeof window !== 'undefined' && window.location?.origin) {
    return withAuthPath(`${window.location.origin}${path}`);
  }
  return withAuthPath(trimmed);
}

export async function loadAuthClient(baseURL: string) {
  const mod = await import('better-auth/client');
  return mod.createAuthClient({ baseURL: resolveAuthBaseURL(baseURL) });
}

export async function signInEmail(baseURL: string, payload: SignInEmailPayload) {
  const auth = await loadAuthClient(baseURL);
  return auth.signIn.email({ email: payload.email, password: payload.password });
}

export async function signUpEmail(baseURL: string, payload: SignUpEmailPayload) {
  const auth = await loadAuthClient(baseURL);
  return auth.signUp.email({
    email: payload.email,
    password: payload.password,
    name: payload.name || payload.email.split('@')[0] || 'User',
  });
}

export async function signOut(baseURL: string) {
  const auth = await loadAuthClient(baseURL);
  return auth.signOut();
}

export async function getSession(baseURL: string): Promise<AuthSessionUser | null> {
  const auth = await loadAuthClient(baseURL);
  const result = await auth.getSession();
  const user = (result as { data?: { user?: AuthSessionUser } }).data?.user;
  return user ?? null;
}
