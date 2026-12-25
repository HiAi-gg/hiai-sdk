export interface SeoMeta {
  title: string;
  description?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: string;
  locale?: string;
  siteName?: string;
}

const PRIVATE_HOST_PATTERN =
  /^(localhost|0\.0\.0\.0|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.|.*\.localhost$|.*\.internal$)/i;

function normalizeHost(value?: string | null): string {
  if (!value) return '';
  const raw = value.trim();
  if (!raw) return '';
  const withProtocol = raw.includes('://') ? raw : `https://${raw}`;
  try {
    return new URL(withProtocol).hostname.toLowerCase();
  } catch {
    return raw.toLowerCase().replace(/^https?:\/\//, '').split('/')[0].split(':')[0];
  }
}

/** Prefer a public site domain; never emit LAN/localhost in canonical/OG URLs. */
export function resolveCanonicalHost(input: {
  siteDomain?: string | null;
  requestHost?: string | null;
  fallback?: string;
}): string {
  const siteHost = normalizeHost(input.siteDomain);
  if (siteHost && !PRIVATE_HOST_PATTERN.test(siteHost)) return siteHost;
  const incoming = normalizeHost(input.requestHost);
  if (incoming && !PRIVATE_HOST_PATTERN.test(incoming)) return incoming;
  return input.fallback || '';
}

export function jsonLdWebSite(meta: Pick<SeoMeta, 'title' | 'description' | 'canonical' | 'siteName'>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: meta.siteName || meta.title,
    description: meta.description,
    url: meta.canonical,
  };
}

export function jsonLdProduct(meta: {
  name: string;
  description?: string;
  url?: string;
  image?: string;
  sku?: string;
  brand?: string;
  price?: number;
  currency?: string;
  availability?: 'InStock' | 'OutOfStock' | 'PreOrder';
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: meta.name,
    description: meta.description,
    url: meta.url,
    image: meta.image,
    sku: meta.sku,
    brand: meta.brand ? { '@type': 'Brand', name: meta.brand } : undefined,
    offers: meta.price != null
      ? {
          '@type': 'Offer',
          price: meta.price,
          priceCurrency: meta.currency || 'EUR',
          availability: `https://schema.org/${meta.availability || 'InStock'}`,
          url: meta.url,
        }
      : undefined,
  };
}

export function jsonLdOrganization(meta: {
  name: string;
  url?: string;
  email?: string;
  areaServed?: string;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: meta.name,
    url: meta.url,
    email: meta.email,
    areaServed: meta.areaServed,
  };
}

export function jsonLdVideoGame(meta: {
  name: string;
  description?: string;
  url?: string;
  image?: string;
  genre?: string;
  gamePlatform?: string[];
  publisher?: string;
  offers?: { price: number; currency: string };
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: meta.name,
    description: meta.description,
    url: meta.url,
    image: meta.image,
    genre: meta.genre,
    gamePlatform: meta.gamePlatform,
    publisher: meta.publisher ? { '@type': 'Organization', name: meta.publisher } : undefined,
    offers: meta.offers
      ? {
          '@type': 'Offer',
          price: meta.offers.price,
          priceCurrency: meta.offers.currency,
        }
      : undefined,
  };
}

export function jsonLdArticle(meta: {
  headline: string;
  description?: string;
  url?: string;
  image?: string;
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
  publisherName?: string;
  author?: string;
}): Record<string, unknown> {
  const authorName = meta.authorName || meta.author;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: meta.headline,
    description: meta.description,
    url: meta.url,
    image: meta.image,
    datePublished: meta.datePublished,
    dateModified: meta.dateModified || meta.datePublished,
    author: authorName ? { '@type': 'Person', name: authorName } : undefined,
    publisher: meta.publisherName ? { '@type': 'Organization', name: meta.publisherName } : undefined,
  };
}

export function jsonLdNewsArticle(meta: {
  headline: string;
  description?: string;
  url?: string;
  image?: string;
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
  publisherName?: string;
  section?: string;
}): Record<string, unknown> {
  return {
    ...jsonLdArticle({
      headline: meta.headline,
      description: meta.description,
      url: meta.url,
      image: meta.image,
      datePublished: meta.datePublished,
      dateModified: meta.dateModified,
      authorName: meta.authorName,
      publisherName: meta.publisherName,
    }),
    '@type': 'NewsArticle',
    articleSection: meta.section,
  };
}

export function jsonLdBreadcrumbList(
  items: Array<{ name: string; url?: string }>,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function jsonLdFaqPage(
  items: Array<{ q: string; a: string }>,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

export function jsonLdItemList(
  items: Array<{ name: string; url?: string }>,
  name?: string,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: item.url,
    })),
  };
}
