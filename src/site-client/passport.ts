import {
  PASSPORT_API_PREFIX,
  type PassportAnalyticsEvent,
  type PassportTimeframe,
  type ShareDisclosure,
  type ShareFormat,
  type ShareTheme,
} from '../contracts/passport';
import { normalizeBase, type FetchImpl } from './http';

export interface PassportFetchOptions {
  apiBase: string;
  fetch?: FetchImpl;
}

async function json<T>(res: Response | Promise<Response>): Promise<T> {
  const resolved = await res;
  const data = (await resolved.json().catch(() => ({}))) as T & { error?: string };
  if (!resolved.ok) throw new Error(data.error || `passport ${resolved.status}`);
  return data;
}

export function createPassportClient(opts: PassportFetchOptions) {
  const fetchImpl = opts.fetch ?? globalThis.fetch;
  const base = normalizeBase(opts.apiBase);

  function qs(timeframe?: PassportTimeframe): string {
    if (!timeframe || timeframe.kind === 'lifetime') return 'timeframe=lifetime';
    if (timeframe.kind === 'this_year') return 'timeframe=this_year';
    if (timeframe.kind === 'last_year') return 'timeframe=last_year';
    return `year=${timeframe.year ?? new Date().getUTCFullYear()}`;
  }

  function request(path: string, init?: RequestInit) {
    return fetchImpl(`${base}${PASSPORT_API_PREFIX}${path}`, {
      credentials: 'include',
      ...init,
      headers: { ...(init?.headers ?? {}) },
    });
  }

  return {
    geo(q: string) {
      return json(request(`/geo?q=${encodeURIComponent(q)}`));
    },
    me(timeframe?: PassportTimeframe) {
      return json(request(`/me?${qs(timeframe)}`));
    },
    year(year: number) {
      return json(request(`/year/${year}`));
    },
    createVisit(body: Record<string, unknown>) {
      return json(
        request(`/visits`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        }),
      );
    },
    updateVisit(id: string, body: Record<string, unknown>) {
      return json(
        request(`/visits/${id}`, {
          method: 'PATCH',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        }),
      );
    },
    deleteVisit(id: string) {
      return json(request(`/visits/${id}`, { method: 'DELETE' }));
    },
    setRating(body: Record<string, unknown>) {
      return json(
        request(`/ratings`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        }),
      );
    },
    respondSuggestion(id: string, accept: boolean) {
      return json(
        request(`/suggestions/${id}/respond`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ accept }),
        }),
      );
    },
    createShare(body: {
      format: ShareFormat;
      theme?: ShareTheme;
      timeframe: PassportTimeframe;
      disclosure: ShareDisclosure;
      displayName?: string;
    }) {
      return json(
        request(`/shares`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        }),
      );
    },
    getShare(token: string) {
      return json(request(`/shares/${token}`));
    },
    createPoll(body: Record<string, unknown>) {
      return json(
        request(`/polls`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        }),
      );
    },
    getPoll(token: string) {
      return json(request(`/polls/${token}`));
    },
    votePoll(token: string, optionId: string) {
      return json(
        request(`/polls/${token}/vote`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ optionId }),
        }),
      );
    },
    publicProfile(username: string) {
      return json(request(`/u/${encodeURIComponent(username)}`));
    },
    destination(slug: string) {
      return json(request(`/destination/${encodeURIComponent(slug)}`));
    },
  };
}

export type PassportClient = ReturnType<typeof createPassportClient>;
export type { PassportAnalyticsEvent };
