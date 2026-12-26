import { describe, expect, it } from 'bun:test';
import { cartItemCount, cartSubtotal, formatMoney, type Cart } from './commerce';

const cart: Cart = {
  id: 'c1',
  currency: 'EUR',
  updatedAt: '2026-09-01T00:00:00.000Z',
  itemCount: 3,
  subtotal: { amount: 80.49, currency: 'EUR' },
  lines: [
    {
      id: 'l1',
      productId: 'p1',
      variantId: 'v1',
      quantity: 2,
      title: 'Lamp',
      unitPrice: { amount: 34.5, currency: 'EUR' },
    },
    {
      id: 'l2',
      productId: 'p2',
      variantId: 'v2',
      quantity: 1,
      title: 'Heater',
      unitPrice: { amount: 11.49, currency: 'EUR' },
    },
  ],
};

describe('commerce contracts', () => {
  it('formats euro money', () => {
    expect(formatMoney({ amount: 41.99, currency: 'EUR' })).toContain('41.99');
  });

  it('counts cart items and subtotal', () => {
    expect(cartItemCount(cart)).toBe(3);
    expect(cartSubtotal(cart).amount).toBe(80.49);
    expect(cartItemCount(undefined)).toBe(0);
  });
});
