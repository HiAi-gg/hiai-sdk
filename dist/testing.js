import"./chunk-ff5vej9k.js";
import"./chunk-hdz2rgvg.js";
import {
  InMemoryIdempotencyStore2
} from "./chunk-tjrtg1s1.js";
import {
  studioDiscoverCapabilities2,
  websWriteCapabilities2,
  fixtureApproval2,
  createMockProjectMachine2,
  runEditorialWriteSequence2
} from "./chunk-ya1egktc.js";
import {
  FIXTURE_APPROVAL_PROOF_SECRET2
} from "./chunk-3zaz2fbf.js";
// fixtures/webs-shared-dataset.json
var webs_shared_dataset_default = {
  description: "Shared synthetic multi-project test dataset for Studio, Discover, Storefront (webs-store/1), Directory, and Travel Agency.",
  owner: {
    id: "owner-synthetic-01",
    name: "Synthetic Owner"
  },
  guestUser: {
    id: "guest-no-access-01",
    role: "guest",
    allowedSiteIds: []
  },
  projects: [
    {
      projectId: "proj-atelier-nord",
      siteId: "007",
      siteSlug: "atelier-nord",
      environment: "production",
      tenantId: "tenant-atelier-01",
      storeId: "store-atelier-01",
      bindingId: "bind-atelier-007",
      status: "active",
      revision: 3,
      updatedAt: "2026-12-26T12:00:00.000Z"
    },
    {
      projectId: "proj-studio-meridian",
      siteId: "550e8400-e29b-41d4-a716-446655440000",
      siteSlug: "studio-meridian",
      environment: "production",
      tenantId: "tenant-meridian-02",
      storeId: "store-meridian-02",
      bindingId: "bind-meridian-uuid",
      status: "active",
      revision: 2,
      updatedAt: "2026-12-26T12:05:00.000Z"
    }
  ],
  catalogs: {
    "bind-atelier-007": {
      contract: "webs-store/1",
      storeId: "store-atelier-01",
      market: "eu",
      revision: 3,
      publishedAt: "2026-12-26T12:00:00.000Z",
      products: [
        {
          id: "prod-atelier-101",
          code: "101",
          slug: "ceramic-kettle",
          images: [
            { url: "https://cdn.example.com/atelier/kettle-ivory-v1.jpg", version: 1, alt: "Ivory ceramic kettle" }
          ],
          categories: [{ slug: "tableware", name: "Tableware" }],
          variants: [
            { id: "var-a-ivory", sku: "AN-101-IV", name: "Ivory", priceMinor: 6800, attributes: { color: "ivory" } },
            { id: "var-a-sage", sku: "AN-101-SG", name: "Sage", priceMinor: null, attributes: { color: "sage" } }
          ],
          content: {
            en: { title: "Atelier Ceramic Kettle", subtitle: "Matte stoneware pour-over" },
            pt: { title: "Chaleira de Ceramica Atelier", subtitle: "Acabamento fosco" }
          },
          price: { amountMinor: 6800, currency: "EUR" },
          pinned: true,
          offers: [
            { id: "offer-a-active", variantId: "var-a-ivory", network: "direct", merchant: "Nordic Goods EU", validUntil: null, availability: "active" },
            { id: "offer-a-disabled", variantId: "var-a-sage", network: "direct", merchant: "Legacy Seller", validUntil: "2025-01-01T00:00:00.000Z", availability: "disabled" }
          ]
        }
      ],
      collections: [
        {
          id: "col-morning-table",
          slug: "morning-table",
          code: "1",
          image: { url: "https://cdn.example.com/atelier/morning-table-v1.jpg", version: 1, alt: "Morning table setup" },
          hotspotsVerifiedVersion: 1,
          content: { en: { title: "Morning Table" } },
          pinned: true,
          items: [
            {
              productId: "prod-atelier-101",
              productCode: "101",
              variantId: "var-a-ivory",
              hotspot: { x: 0.42, y: 0.58 },
              note: { en: "Centered beside linen napkin" }
            }
          ]
        }
      ]
    },
    "bind-meridian-uuid": {
      contract: "webs-store/1",
      storeId: "store-meridian-02",
      market: "us",
      revision: 2,
      publishedAt: "2026-12-26T12:05:00.000Z",
      products: [
        {
          id: "prod-meridian-101",
          code: "101",
          slug: "ceramic-kettle",
          images: [
            { url: "https://cdn.example.com/meridian/kettle-slate-v1.jpg", version: 1, alt: "Slate ceramic kettle" }
          ],
          categories: [{ slug: "kitchen", name: "Kitchen" }],
          variants: [
            { id: "var-m-slate", sku: "SM-101-SL", name: "Slate", priceMinor: 7900, attributes: { color: "slate" } }
          ],
          content: {
            en: { title: "Meridian Ceramic Kettle", subtitle: "Brushed handle edition" }
          },
          price: { amountMinor: 7900, currency: "USD" },
          pinned: false,
          offers: [
            { id: "offer-m-active", variantId: "var-m-slate", network: "partner", merchant: "Meridian House US", validUntil: null, availability: "active" }
          ]
        }
      ],
      collections: []
    }
  },
  offers: {
    "offer-a-active": {
      status: 200,
      url: "https://merchant.example.com/nordic-goods/ceramic-kettle",
      merchant: "Nordic Goods EU",
      network: "direct",
      attributionRef: "ref_atelier_nord_101"
    },
    "offer-a-disabled": {
      status: 410,
      error: "OFFER_DISABLED"
    },
    "offer-m-active": {
      status: 200,
      url: "https://merchant.example.com/meridian-house/ceramic-kettle",
      merchant: "Meridian House US",
      network: "partner",
      attributionRef: "ref_studio_meridian_101"
    }
  },
  duplicateTourEventId: "tour_evt_20261226_dup001",
  tourReceipts: {
    tour_evt_20261226_dup001: {
      eventId: "tour_evt_20261226_dup001",
      kind: "tour_requested",
      status: "accepted",
      reason: null,
      occurredAt: "2026-12-26T12:10:00.000Z",
      receivedAt: "2026-12-26T12:10:02.000Z"
    }
  },
  discover: [
    {
      id: "disc-01",
      slug: "atelier-nord-showcase",
      kind: "website",
      curationStatus: "selected",
      isOwnProject: false,
      title: "Atelier Nord",
      originalUrl: "https://atelier-nord.example.com",
      reviewedAt: "2026-12-20",
      editorBadge: "Selected",
      summary: "Calm editorial storefront pairing isolated cutouts with tactile list navigation.",
      coverImage: "https://cdn.example.com/discover/atelier-cover.jpg",
      screenshots: [
        { device: "phone", url: "https://cdn.example.com/discover/atelier-phone.jpg", alt: "Mobile view", caption: "390px editorial board" },
        { device: "desktop", url: "https://cdn.example.com/discover/atelier-desktop.jpg", alt: "Desktop view", caption: "1440px split gallery" }
      ],
      tags: ["storefront", "editorial"]
    }
  ],
  directory: {
    businesses: [
      {
        id: "biz-01",
        slug: "costa-accounting",
        name: "Costa Accounting",
        category: "Accounting",
        country: "PT",
        region: "North Coast",
        city: "Harbor City",
        languages: ["en", "pt"],
        contacts: { phone: "+351 000 000 001", website: "https://costa.example.com" },
        verifiedAt: "2026-12-15",
        status: "active"
      }
    ],
    resources: [
      {
        id: "res-01",
        slug: "founders-open-grant",
        title: "Atlantic Founders Microgrant",
        resourceType: "Grant",
        terms: "Early-stage teams based in EU",
        region: "EU",
        benefitLabel: "EUR 10,000 non-dilutive",
        deadlineAt: null,
        intakeStatus: "rolling",
        sourceName: "Atlantic Innovation Portal",
        sourceUrl: "https://grants.example.com/atlantic",
        applyUrl: "https://grants.example.com/atlantic/apply",
        verifiedAt: "2026-12-18"
      },
      {
        id: "res-02",
        slug: "autumn-fellowship",
        title: "Design Systems Fellowship",
        resourceType: "Fellowship",
        terms: "Open internationally",
        region: "Global",
        deadlineAt: null,
        intakeStatus: "unknown",
        sourceName: "Open Systems Registry",
        sourceUrl: "https://registry.example.com/fellowship",
        verifiedAt: "2026-11-02"
      }
    ]
  },
  tours: [
    {
      id: "tour-coast-5d",
      slug: "north-coast-5-days",
      title: "Southern Coast Slow Escape",
      destination: "North Coast, Coastal Region",
      durationDays: 5,
      priceFrom: { amountMinor: 89000, currency: "EUR" },
      priceMode: "from",
      dates: ["2027-03-14", "2027-04-11"],
      inclusions: ["Boutique stays", "Local guide", "Morning breakfasts"],
      exclusions: ["International flights"],
      itinerary: [
        { day: 1, title: "Arrival & Old Town Walk", summary: "Settle in near the riverfront and enjoy an evening orientation." },
        { day: 2, title: "Island Boat & Salt Pans", summary: "Guided lagoon crossing and coastal tasting lunch." }
      ],
      gallery: [
        { url: "https://cdn.example.com/tours/coast-1.jpg", version: 1, alt: "Coastal cliffs at sunrise" }
      ]
    }
  ]
};

// src/mock-webs.ts
var WEBS_SHARED_DATASET = webs_shared_dataset_default;
function jsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "x-request-id": "mock-req-id",
      ...headers
    }
  });
}
function createMockWebsFetch(opts = {}) {
  const data = opts.dataset ?? webs_shared_dataset_default;
  const idempotency = new InMemoryIdempotencyStore2;
  const siteRevisions = new Map;
  for (const p of data.projects) {
    siteRevisions.set(p.siteId, p.revision);
    siteRevisions.set(p.siteSlug, p.revision);
  }
  const mockFetch = async (input, init) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url);
    const method = (init?.method ?? "GET").toUpperCase();
    const path = url.pathname;
    if (opts.asGuest && (path.startsWith("/api/sites") || path.startsWith("/api/integrations/webs/v1"))) {
      return jsonResponse({ error: "SITE_MISMATCH" }, 403);
    }
    const v1SiteMatch = path.match(/^\/api\/v1\/sites\/([^/]+)$/);
    if (v1SiteMatch && method === "GET") {
      const slug = decodeURIComponent(v1SiteMatch[1]);
      const proj = data.projects.find((p) => p.siteSlug === slug);
      if (!proj)
        return jsonResponse({ error: "NOT_FOUND" }, 404);
      return jsonResponse({ site: { id: 1, slug: proj.siteSlug, name: proj.projectId, status: proj.status } });
    }
    const draftMatch = path.match(/^\/api\/sites\/([^/]+)\/draft$/);
    if (draftMatch && method === "PUT") {
      const siteId = decodeURIComponent(draftMatch[1]);
      const bodyText = typeof init?.body === "string" ? init.body : "{}";
      const body = JSON.parse(bodyText);
      const key = body.idempotencyKey;
      const run = () => {
        const current = siteRevisions.get(siteId) ?? 1;
        if (body.expectedRevision !== undefined && body.expectedRevision !== current) {
          return {
            status: 409,
            body: {
              error: "REVISION_CONFLICT",
              currentRevision: current,
              serverUpdatedAt: new Date().toISOString()
            }
          };
        }
        const next = current + 1;
        siteRevisions.set(siteId, next);
        return { status: 200, body: { siteId, revision: next, saved: true } };
      };
      if (key) {
        try {
          const { response } = idempotency.execute(key, { siteId, body }, run);
          return jsonResponse(response.body, response.status);
        } catch {
          return jsonResponse({ error: "OPERATION_PAYLOAD_MISMATCH" }, 409);
        }
      }
      const result = run();
      return jsonResponse(result.body, result.status);
    }
    const studioSiteMatch = path.match(/^\/api\/sites\/([^/]+)$/);
    if (studioSiteMatch && method === "GET") {
      const idOrSlug = decodeURIComponent(studioSiteMatch[1]);
      const proj = data.projects.find((p) => p.siteId === idOrSlug || p.siteSlug === idOrSlug);
      if (!proj)
        return jsonResponse({ error: "NOT_FOUND" }, 404);
      return jsonResponse({ ...proj, revision: siteRevisions.get(proj.siteId) ?? proj.revision });
    }
    if (path === "/api/integrations/webs/v1/bindings" && method === "GET") {
      return jsonResponse({ data: data.projects });
    }
    const catMatch = path.match(/^\/api\/integrations\/webs\/v1\/bindings\/([^/]+)\/catalog$/);
    if (catMatch && method === "GET") {
      const bindingId = decodeURIComponent(catMatch[1]);
      const catalog = data.catalogs[bindingId];
      if (!catalog)
        return jsonResponse({ error: "CATALOG_NOT_PUBLISHED" }, 404);
      const etag = `"cat-${bindingId}-r${catalog.revision}"`;
      const reqHeaders = new Headers(init?.headers);
      if (reqHeaders.get("If-None-Match") === etag) {
        return new Response(null, { status: 304, headers: { ETag: etag } });
      }
      return jsonResponse({ data: catalog }, 200, { ETag: etag });
    }
    const offerMatch = path.match(/^\/api\/integrations\/webs\/v1\/bindings\/([^/]+)\/offers\/([^/]+)$/);
    if (offerMatch && method === "GET") {
      const offerId = decodeURIComponent(offerMatch[2]);
      const offer = data.offers[offerId];
      if (!offer)
        return jsonResponse({ error: "OFFER_NOT_FOUND" }, 404);
      if (offer.status === 410)
        return jsonResponse({ error: "OFFER_DISABLED" }, 410);
      const { status: _s, ...payload } = offer;
      return jsonResponse({ data: payload }, 200);
    }
    const receiptMatch = path.match(/^\/api\/integrations\/webs\/v1\/bindings\/([^/]+)\/requests\/([^/]+)$/);
    if (receiptMatch && method === "GET") {
      const eventId = decodeURIComponent(receiptMatch[2]);
      const receipt = data.tourReceipts[eventId];
      if (!receipt)
        return jsonResponse({ error: "REQUEST_NOT_RECEIVED" }, 404);
      return jsonResponse({ data: receipt }, 200);
    }
    return jsonResponse({ error: "NOT_FOUND", path }, 404);
  };
  return mockFetch;
}
export {
  FIXTURE_APPROVAL_PROOF_SECRET2 as FIXTURE_APPROVAL_PROOF_SECRET,
  WEBS_SHARED_DATASET,
  createMockProjectMachine2 as createMockProjectMachine,
  createMockWebsFetch,
  fixtureApproval2 as fixtureApproval,
  runEditorialWriteSequence2 as runEditorialWriteSequence,
  studioDiscoverCapabilities2 as studioDiscoverCapabilities,
  websWriteCapabilities2 as websWriteCapabilities
};

//# debugId=44404FAECD7D943D64756E2164756E21
//# sourceMappingURL=testing.js.map
