import {
  SdkError2
} from "./chunk-hdz2rgvg.js";

// src/contracts/storefront.ts
import { z } from "zod";
var STOREFRONT_CONTRACT_VERSION2 = "webs-store/1";
var STOREFRONT_MARKETS2 = ["eu", "gb", "ca", "us", "br"];
var StorefrontMarketSchema2 = z.string().regex(/^[a-z]{2,8}$/, "Invalid market code");
var STOREFRONT_MARKET_DEFAULT_CURRENCIES2 = {
  eu: "EUR",
  gb: "GBP",
  ca: "CAD",
  us: "USD",
  br: "BRL"
};
function parseStorefrontMarket2(raw) {
  const v = String(raw ?? "").trim().toLowerCase();
  if (!v || !/^[a-z]{2,8}$/.test(v)) {
    throw new SdkError2({
      code: "validation",
      apiCode: "VALIDATION_FAILED",
      status: 422,
      message: `Invalid or missing storefront market code: ${String(raw ?? "")}`,
      issues: [{ path: "market", message: "Expected lowercase 2-8 letter market code (e.g. eu, gb, ca, us, br)" }]
    });
  }
  return v;
}
function adaptLegacyRegionToMarket2(region) {
  const v = String(region ?? "").trim().toLowerCase();
  if (v === "uk")
    return "gb";
  return parseStorefrontMarket2(v);
}
var MinorMoneySchema2 = z.object({
  amountMinor: z.number().int().nonnegative(),
  currency: z.string().length(3)
});
function formatMinorMoney2(price, locale = "en-IE", opts) {
  if (price == null)
    return opts?.unknownLabel ?? "Price unavailable";
  if (price.amountMinor === 0)
    return opts?.freeLabel ?? "Free";
  const currency = price.currency.toUpperCase();
  const divisor = currency === "JPY" || currency === "KRW" ? 1 : 100;
  const major = price.amountMinor / divisor;
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(major);
  } catch {
    return `${currency} ${major.toFixed(divisor === 1 ? 0 : 2)}`;
  }
}
var HotspotCoordsSchema2 = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1)
});
var StorefrontMediaSchema2 = z.object({
  url: z.string().min(1),
  version: z.number().int().positive(),
  alt: z.string().optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional()
});
var StorefrontOfferSchema2 = z.object({
  id: z.string().min(1),
  variantId: z.string().nullable(),
  network: z.string().min(1),
  merchant: z.string().min(1),
  validUntil: z.string().nullable(),
  active: z.boolean().optional(),
  availability: z.enum(["active", "disabled", "expired", "unavailable"]).optional()
});
var StorefrontVariantSchema2 = z.object({
  id: z.string().min(1),
  sku: z.string().optional(),
  name: z.string().nullable(),
  priceMinor: z.number().int().nonnegative().nullable(),
  attributes: z.record(z.string(), z.string()).default({})
});
var StorefrontLocalizedContentSchema2 = z.object({
  title: z.string().min(1).optional(),
  subtitle: z.string().optional(),
  description: z.string().optional()
}).passthrough();
var StorefrontProductSchema2 = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  slug: z.string().min(1),
  images: z.array(z.union([z.string().min(1), StorefrontMediaSchema2])).default([]),
  categories: z.array(z.object({ slug: z.string().min(1), name: z.string().min(1) })).default([]),
  variants: z.array(StorefrontVariantSchema2).default([]),
  content: z.record(z.string(), StorefrontLocalizedContentSchema2),
  price: MinorMoneySchema2.nullable(),
  pinned: z.boolean().default(false),
  offers: z.array(StorefrontOfferSchema2).default([])
});
var StorefrontCollectionItemSchema2 = z.object({
  productId: z.string().min(1),
  productCode: z.string().min(1),
  variantId: z.string().nullable(),
  hotspot: HotspotCoordsSchema2.nullable(),
  note: z.record(z.string(), z.string()).optional()
});
var StorefrontCollectionSchema2 = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  code: z.string().min(1),
  image: StorefrontMediaSchema2.nullable(),
  hotspotsVerifiedVersion: z.number().int().positive().optional(),
  content: z.record(z.string(), StorefrontLocalizedContentSchema2),
  pinned: z.boolean().default(false),
  items: z.array(StorefrontCollectionItemSchema2).default([])
});
var StorefrontCatalogSnapshotSchema2 = z.object({
  contract: z.literal(STOREFRONT_CONTRACT_VERSION2),
  storeId: z.string().min(1),
  market: StorefrontMarketSchema2,
  revision: z.union([z.number().int().nonnegative(), z.literal("draft")]),
  publishedAt: z.string().nullable(),
  products: z.array(StorefrontProductSchema2),
  collections: z.array(StorefrontCollectionSchema2)
});
var AdminRequestReceiptSchema2 = z.object({
  eventId: z.string().min(1),
  kind: z.string().min(1),
  status: z.enum(["accepted", "quarantined"]),
  reason: z.string().nullable(),
  occurredAt: z.string().min(1),
  receivedAt: z.string().min(1)
});
var OfferRedirectRequestSchema2 = z.object({
  bindingId: z.string().min(1),
  offerId: z.string().min(1),
  country: z.string().length(2).optional()
}).strict();
var OfferRedirectResponseSchema2 = z.object({
  url: z.string().min(1),
  merchant: z.string().min(1),
  network: z.string().min(1),
  attributionRef: z.string().min(1)
});
function collectionNeedsHotspotVerification2(col) {
  if (!col.image || col.items.length === 0)
    return false;
  return col.hotspotsVerifiedVersion !== col.image.version;
}

// src/contracts/travel.ts
import { z as z2 } from "zod";
var TOUR_EVENT_ID_REGEX2 = /^[A-Za-z0-9_.-]{8,100}$/;
var TOUR_DELIVERY_STATUSES2 = ["not_connected", "pending", "delivered", "failed"];
var TourDeliveryStatusSchema2 = z2.enum(TOUR_DELIVERY_STATUSES2);
var FORBIDDEN_BROWSER_CRM_FIELDS2 = [
  "projectId",
  "crmProject",
  "permissions",
  "serviceToken",
  "authorization",
  "tenantId",
  "storeId"
];
var TourInquiryPayloadSchema2 = z2.object({
  tourId: z2.string().min(1),
  tourTitle: z2.string().min(1),
  dateFrom: z2.string().optional(),
  dateTo: z2.string().optional(),
  adults: z2.number().int().min(1).max(99).default(2),
  children: z2.number().int().min(0).max(99).default(0),
  name: z2.string().min(1).max(160),
  phone: z2.string().max(40).optional(),
  email: z2.string().max(254).optional(),
  channel: z2.enum(["site", "email", "phone", "whatsapp"]).default("site"),
  source: z2.string().min(1).max(120).default("tour-page"),
  locale: z2.string().min(2).max(12).default("en"),
  marketingConsent: z2.boolean().default(false),
  notes: z2.string().max(2000).optional()
}).superRefine((data, ctx) => {
  const phone = (data.phone ?? "").trim();
  const email = (data.email ?? "").trim();
  if (!phone && !email) {
    ctx.addIssue({
      code: "custom",
      path: ["phone"],
      message: "Provide either a phone number or an email address."
    });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    ctx.addIssue({
      code: "custom",
      path: ["email"],
      message: "Enter a valid email address."
    });
  }
  if (data.dateFrom && data.dateTo && data.dateTo < data.dateFrom) {
    ctx.addIssue({
      code: "custom",
      path: ["dateTo"],
      message: "Return date must not be earlier than departure date."
    });
  }
});
function validateBrowserTourInquiry2(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new SdkError2({
      code: "validation",
      apiCode: "VALIDATION_FAILED",
      message: "Tour inquiry payload must be an object"
    });
  }
  const record = raw;
  const forbiddenFound = FORBIDDEN_BROWSER_CRM_FIELDS2.filter((field) => (field in record));
  if (forbiddenFound.length > 0) {
    throw new SdkError2({
      code: "forbidden",
      apiCode: "VALIDATION_FAILED",
      status: 403,
      message: `Browser tour inquiry cannot specify server-controlled CRM fields: ${forbiddenFound.join(", ")}`,
      issues: forbiddenFound.map((f) => ({ path: f, message: "Forbidden field in browser payload" }))
    });
  }
  const parsed = TourInquiryPayloadSchema2.safeParse(record);
  if (!parsed.success) {
    throw new SdkError2({
      code: "validation",
      apiCode: "VALIDATION_FAILED",
      status: 422,
      message: parsed.error.issues[0]?.message ?? "Invalid tour inquiry payload",
      issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message, code: i.code }))
    });
  }
  return parsed.data;
}
var TourInquiryReceiptSchema2 = z2.object({
  eventId: z2.string().regex(TOUR_EVENT_ID_REGEX2, "eventId must be 8..100 chars of [A-Za-z0-9_.-]"),
  accepted: z2.boolean(),
  status: TourDeliveryStatusSchema2,
  receivedAt: z2.string().optional(),
  deliveredAt: z2.string().optional(),
  receiptRef: z2.string().optional()
});
var TourItineraryDaySchema2 = z2.object({
  day: z2.number().int().positive(),
  title: z2.string().min(1),
  summary: z2.string().min(1)
});
var TourItemSchema2 = z2.object({
  id: z2.string().min(1),
  slug: z2.string().min(1),
  title: z2.string().min(1),
  destination: z2.string().min(1),
  durationDays: z2.number().int().positive(),
  priceFrom: MinorMoneySchema2.nullable(),
  priceMode: z2.enum(["from", "on_request"]),
  dates: z2.array(z2.string().min(1)).default([]),
  inclusions: z2.array(z2.string().min(1)).default([]),
  exclusions: z2.array(z2.string().min(1)).default([]),
  itinerary: z2.array(TourItineraryDaySchema2).default([]),
  gallery: z2.array(StorefrontMediaSchema2).default([]),
  summary: z2.string().optional()
});

export { STOREFRONT_CONTRACT_VERSION2, STOREFRONT_MARKETS2, StorefrontMarketSchema2, STOREFRONT_MARKET_DEFAULT_CURRENCIES2, parseStorefrontMarket2, adaptLegacyRegionToMarket2, MinorMoneySchema2, formatMinorMoney2, HotspotCoordsSchema2, StorefrontMediaSchema2, StorefrontOfferSchema2, StorefrontVariantSchema2, StorefrontLocalizedContentSchema2, StorefrontProductSchema2, StorefrontCollectionItemSchema2, StorefrontCollectionSchema2, StorefrontCatalogSnapshotSchema2, AdminRequestReceiptSchema2, OfferRedirectRequestSchema2, OfferRedirectResponseSchema2, collectionNeedsHotspotVerification2, TOUR_EVENT_ID_REGEX2, TOUR_DELIVERY_STATUSES2, TourDeliveryStatusSchema2, FORBIDDEN_BROWSER_CRM_FIELDS2, TourInquiryPayloadSchema2, validateBrowserTourInquiry2, TourInquiryReceiptSchema2, TourItineraryDaySchema2, TourItemSchema2 };

//# debugId=617976ABA29113AC64756E2164756E21
//# sourceMappingURL=chunk-gq3383vc.js.map
