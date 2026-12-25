export function normalizeBase(apiBase: string): string {
  return apiBase.replace(/\/+$/, '');
}

export type FetchImpl = typeof fetch;
