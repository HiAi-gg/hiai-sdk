import {
  CART_API_PREFIX,
  CART_ID_STORAGE_KEY,
  COMMERCE_API_PREFIX,
  type Cart,
  type CatalogQuery,
  type CatalogResult,
  type CheckoutStartResult,
  type Collection,
  type CommerceResult,
  type Product,
} from '../contracts/commerce';
import { normalizeBase, type FetchImpl } from './http';

export interface CommerceFetchOptions {
  apiBase: string;
  fetch?: FetchImpl;
  siteSlug: string;
}

function fail<T>(error: string, code: string, retryable = false): CommerceResult<T> {
  return { success: false, error, code, retryable };
}

async function parseJson<T>(res: Response): Promise<CommerceResult<T>> {
  try {
    const json = (await res.json()) as CommerceResult<T> & {
      data?: T;
      error?: string;
      code?: string;
      products?: unknown;
    };
    if (res.ok && json.success && 'data' in json) {
      return { success: true, data: json.data as T };
    }
    if (res.ok && json.data) {
      return { success: true, data: json.data };
    }
    return fail(
      json.error || (res.status === 404 ? 'Not found' : 'Request failed'),
      json.code || (res.status === 404 ? 'NOT_FOUND' : 'UNKNOWN'),
      res.status >= 500,
    );
  } catch {
    return fail('Network error. Please try again.', 'NETWORK', true);
  }
}

function cartStorageKey(siteSlug: string): string {
  return `${CART_ID_STORAGE_KEY}:${siteSlug}`;
}

export function readStoredCartId(siteSlug: string): string | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    return localStorage.getItem(cartStorageKey(siteSlug));
  } catch {
    return null;
  }
}

export function writeStoredCartId(siteSlug: string, cartId: string): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(cartStorageKey(siteSlug), cartId);
  } catch {
    /* ignore quota */
  }
}

export function createCommerceClient(opts: CommerceFetchOptions) {
  const fetchImpl = opts.fetch ?? globalThis.fetch;
  const base = normalizeBase(opts.apiBase);

  async function request<T>(path: string, init?: RequestInit): Promise<CommerceResult<T>> {
    try {
      const res = await fetchImpl(`${base}${path}`, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...(init?.headers ?? {}),
        },
      });
      return parseJson<T>(res);
    } catch {
      return fail('Network error. Please try again.', 'NETWORK', true);
    }
  }

  return {
    products: {
      list(query: CatalogQuery = {}): Promise<CommerceResult<CatalogResult>> {
        const params = new URLSearchParams();
        if (query.category) params.set('category', query.category);
        if (query.collection) params.set('collection', query.collection);
        if (query.sort) params.set('sort', query.sort);
        if (query.q) params.set('q', query.q);
        const qs = params.toString();
        return request<CatalogResult>(`${COMMERCE_API_PREFIX}/products${qs ? `?${qs}` : ''}`);
      },
      get(slug: string): Promise<CommerceResult<Product>> {
        return request<Product>(`${COMMERCE_API_PREFIX}/products/${encodeURIComponent(slug)}`);
      },
    },
    collections: {
      list(): Promise<CommerceResult<Collection[]>> {
        return request<Collection[]>(`${COMMERCE_API_PREFIX}/collections`);
      },
      get(slug: string): Promise<CommerceResult<Collection>> {
        return request<Collection>(`${COMMERCE_API_PREFIX}/collections/${encodeURIComponent(slug)}`);
      },
    },
    cart: {
      get(cartId = readStoredCartId(opts.siteSlug)): Promise<CommerceResult<Cart>> {
        const qs = cartId ? `?cartId=${encodeURIComponent(cartId)}` : '';
        return request<Cart>(`${CART_API_PREFIX}${qs}`);
      },
      async add(input: {
        variantId: string;
        quantity?: number;
        cartId?: string;
      }): Promise<CommerceResult<Cart>> {
        const cartId = input.cartId ?? readStoredCartId(opts.siteSlug) ?? undefined;
        const result = await request<Cart>(`${CART_API_PREFIX}/items`, {
          method: 'POST',
          body: JSON.stringify({
            cartId,
            variantId: input.variantId,
            quantity: input.quantity ?? 1,
          }),
        });
        if (result.success) writeStoredCartId(opts.siteSlug, result.data.id);
        return result;
      },
      update(input: {
        lineId: string;
        quantity: number;
        cartId?: string;
      }): Promise<CommerceResult<Cart>> {
        const cartId = input.cartId ?? readStoredCartId(opts.siteSlug);
        return request<Cart>(`${CART_API_PREFIX}/items/${encodeURIComponent(input.lineId)}`, {
          method: 'PATCH',
          body: JSON.stringify({ cartId, quantity: input.quantity }),
        });
      },
      remove(input: { lineId: string; cartId?: string }): Promise<CommerceResult<Cart>> {
        const cartId = input.cartId ?? readStoredCartId(opts.siteSlug);
        const qs = cartId ? `?cartId=${encodeURIComponent(cartId)}` : '';
        return request<Cart>(`${CART_API_PREFIX}/items/${encodeURIComponent(input.lineId)}${qs}`, {
          method: 'DELETE',
        });
      },
      checkout(cartId = readStoredCartId(opts.siteSlug)): Promise<CommerceResult<CheckoutStartResult>> {
        return request<CheckoutStartResult>(`${COMMERCE_API_PREFIX}/checkout`, {
          method: 'POST',
          body: JSON.stringify({ cartId }),
        });
      },
    },
  };
}

export type CommerceClient = ReturnType<typeof createCommerceClient>;
