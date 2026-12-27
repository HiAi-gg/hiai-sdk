/**
 * Catalog, cart, and checkout HTTP contracts.
 * Sites implement `/api/v1/commerce/*` and `/api/v1/cart/*`.
 * Stripe session create stays on the server; the browser only redirects.
 */

export const COMMERCE_API_PREFIX = '/api/v1/commerce' as const;
export const CART_API_PREFIX = '/api/v1/cart' as const;
export const CART_ID_STORAGE_KEY = 'webs_cart_id' as const;

export const PRODUCT_STATUSES = ['draft', 'active', 'archived'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const INVENTORY_STATES = ['in_stock', 'low_stock', 'sold_out', 'preorder'] as const;
export type InventoryState = (typeof INVENTORY_STATES)[number];

export interface Money {
  amount: number;
  currency: string;
}

export interface ProductMedia {
  id: string;
  src: string;
  alt: string;
  kind?: 'image' | 'video';
  width?: number;
  height?: number;
}

export interface ProductBadge {
  id: string;
  label: string;
  tone?: 'sale' | 'new' | 'highlight' | 'neutral' | 'sold-out';
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku?: string;
  title: string;
  price: Money;
  compareAtPrice?: Money;
  inventory: InventoryState;
  quantity?: number | null;
  options?: Record<string, string>;
  stripePriceId?: string;
  mediaIds?: string[];
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  tagline?: string;
  description?: string;
  status: ProductStatus;
  categoryId?: string;
  collectionIds?: string[];
  badges?: ProductBadge[];
  media: ProductMedia[];
  variants: ProductVariant[];
  defaultVariantId?: string;
  hoverMediaId?: string;
  whyWeLikeIt?: string[];
  overview?: string;
  details?: string[];
  materials?: string[];
  dimensions?: string[];
  packageContents?: string[];
  shipping?: string[];
  returns?: string[];
  relatedProductIds?: string[];
  metadata?: Record<string, string>;
}

export interface Category {
  id: string;
  slug: string;
  title: string;
  description?: string;
  parentId?: string | null;
}

export interface Collection {
  id: string;
  slug: string;
  title: string;
  eyebrow?: string;
  description?: string;
  productIds: string[];
  heroMedia?: ProductMedia;
  blocks?: CollectionBlock[];
  metadata?: Record<string, string>;
}

export type CollectionBlock =
  | { type: 'hero'; eyebrow?: string; heading: string; body?: string; meta?: string }
  | { type: 'text'; heading?: string; body: string }
  | { type: 'media'; src: string; alt: string; caption?: string }
  | { type: 'product-grid'; productIds: string[]; heading?: string }
  | { type: 'product-feature'; productId: string; heading?: string; body?: string; align?: 'start' | 'end' }
  | { type: 'split'; heading: string; body: string; src?: string; alt?: string }
  | { type: 'quote'; quote: string; attribution?: string }
  | { type: 'marquee'; items: string[] }
  | { type: 'cta'; heading: string; body?: string; label: string; href: string }
  | { type: 'bundle'; heading: string; body?: string; productIds: string[]; price: Money; compareAtPrice?: Money };

export interface CartLine {
  id: string;
  productId: string;
  variantId: string;
  quantity: number;
  title: string;
  variantTitle?: string;
  image?: string;
  unitPrice: Money;
  href?: string;
}

export interface Cart {
  id: string;
  currency: string;
  lines: CartLine[];
  subtotal: Money;
  itemCount: number;
  updatedAt: string;
}

export interface CatalogQuery {
  category?: string;
  collection?: string;
  sort?: 'featured' | 'newest' | 'price-asc' | 'price-desc';
  q?: string;
}

export interface CatalogResult {
  products: Product[];
  categories: Category[];
  total: number;
}

export type CommerceResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; code: string; retryable?: boolean };

export interface CheckoutStartResult {
  mode: 'stripe' | 'hosted' | 'dev';
  url?: string;
  message?: string;
}

export const COMMERCE_ERROR_CODES = [
  'NOT_FOUND',
  'SOLD_OUT',
  'INVALID_VARIANT',
  'CART_EMPTY',
  'CHECKOUT_UNAVAILABLE',
  'VALIDATION_FAILED',
  'NETWORK',
  'UNKNOWN',
] as const;

export type CommerceErrorCode = (typeof COMMERCE_ERROR_CODES)[number];

export function formatMoney(money: Money, locale = 'en-IE'): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: money.currency,
    }).format(money.amount);
  } catch {
    return `${money.currency} ${money.amount.toFixed(2)}`;
  }
}

export function cartItemCount(cart: Cart | null | undefined): number {
  return cart?.itemCount ?? cart?.lines.reduce((sum, line) => sum + line.quantity, 0) ?? 0;
}

export function cartSubtotal(cart: Cart | null | undefined): Money {
  if (cart?.subtotal) return cart.subtotal;
  const currency = cart?.currency ?? 'EUR';
  const amount = cart?.lines.reduce((sum, line) => sum + line.unitPrice.amount * line.quantity, 0) ?? 0;
  return { amount, currency };
}
