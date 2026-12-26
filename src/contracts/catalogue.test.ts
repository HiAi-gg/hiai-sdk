import { describe, expect, it } from 'bun:test';
import {
  EVIDENCE_LEVELS,
  PRODUCT_CATEGORIES,
  REGION_CODES,
  evidenceLabel,
  formatCatalogueMoney,
  parseRegionCode,
  pickOfferForRegion,
  type Offer,
} from './catalogue';

const sampleOffers: Offer[] = [
  {
    id: 'eu-store',
    productId: 'p1',
    merchantId: 'store-eu',
    merchantName: 'iHerb EU',
    region: 'EU',
    href: 'https://store.example.com',
    label: 'See at iHerb',
    price: { amount: 18.99, currency: 'EUR' },
    pricePerServing: { amount: 1.33, currency: 'EUR' },
    servingLabel: 'cup',
    availability: 'in_stock',
    sponsored: true,
  },
  {
    id: 'us-direct',
    productId: 'p1',
    merchantId: 'brand-us',
    merchantName: 'Brand Direct',
    region: 'US',
    href: 'https://example.com',
    label: 'Brand direct',
    price: { amount: 20, currency: 'USD' },
    pricePerServing: { amount: 1.33, currency: 'USD' },
    servingLabel: 'cup',
    availability: 'in_stock',
    sponsored: true,
  },
];

describe('catalogue contracts', () => {
  it('locks region and evidence vocabularies', () => {
    expect(REGION_CODES).toEqual(['EU', 'US']);
    expect(EVIDENCE_LEVELS).toContain('TRADITIONAL_USE');
    expect(PRODUCT_CATEGORIES).toContain('functional-mushrooms');
    expect(evidenceLabel('MODERATE')).toBe('Moderate');
  });

  it('parses region codes with a safe fallback', () => {
    expect(parseRegionCode('US')).toBe('US');
    expect(parseRegionCode('xx')).toBe('EU');
  });

  it('selects region-specific offers without mixing currencies', () => {
    const eu = pickOfferForRegion(sampleOffers, 'EU');
    const us = pickOfferForRegion(sampleOffers, 'US');
    expect(eu?.price.currency).toBe('EUR');
    expect(us?.price.currency).toBe('USD');
    expect(formatCatalogueMoney(eu!.price)).toContain('18.99');
  });
});
