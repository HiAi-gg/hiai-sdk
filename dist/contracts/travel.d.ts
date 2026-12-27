/**
 * Travel Agency catalog and inquiry contracts aligned with `webs-store/1`.
 * - Phone OR email is sufficient (never demands a fake email).
 * - Rejects browser-supplied CRM routing/auth fields (`projectId`, `serviceToken`, etc.).
 * - Distinguishes `accepted` vs delivery status (`not_connected | pending | delivered | failed`) vs receipt.
 * - Receipts omit PII (`name`, `email`, `phone`).
 */
import { z } from 'zod';
export declare const TOUR_EVENT_ID_REGEX: RegExp;
export declare const TOUR_DELIVERY_STATUSES: readonly ["not_connected", "pending", "delivered", "failed"];
export declare const TourDeliveryStatusSchema: z.ZodEnum<{
    failed: "failed";
    not_connected: "not_connected";
    pending: "pending";
    delivered: "delivered";
}>;
export type TourDeliveryStatus = z.infer<typeof TourDeliveryStatusSchema>;
export declare const FORBIDDEN_BROWSER_CRM_FIELDS: readonly ["projectId", "crmProject", "permissions", "serviceToken", "authorization", "tenantId", "storeId"];
export declare const TourInquiryPayloadSchema: z.ZodObject<{
    tourId: z.ZodString;
    tourTitle: z.ZodString;
    dateFrom: z.ZodOptional<z.ZodString>;
    dateTo: z.ZodOptional<z.ZodString>;
    adults: z.ZodDefault<z.ZodNumber>;
    children: z.ZodDefault<z.ZodNumber>;
    name: z.ZodString;
    phone: z.ZodOptional<z.ZodString>;
    email: z.ZodOptional<z.ZodString>;
    channel: z.ZodDefault<z.ZodEnum<{
        site: "site";
        email: "email";
        phone: "phone";
        whatsapp: "whatsapp";
    }>>;
    source: z.ZodDefault<z.ZodString>;
    locale: z.ZodDefault<z.ZodString>;
    marketingConsent: z.ZodDefault<z.ZodBoolean>;
    notes: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type TourInquiryPayload = z.infer<typeof TourInquiryPayloadSchema>;
/**
 * Validates a browser-originated tour inquiry payload and rejects any injected
 * CRM routing, tenant/store scoping, permission, or service token fields.
 */
export declare function validateBrowserTourInquiry(raw: unknown): TourInquiryPayload;
/**
 * Privacy-safe tour request receipt — explicitly omits contact PII (`name`, `email`, `phone`).
 */
export declare const TourInquiryReceiptSchema: z.ZodObject<{
    eventId: z.ZodString;
    accepted: z.ZodBoolean;
    status: z.ZodEnum<{
        failed: "failed";
        not_connected: "not_connected";
        pending: "pending";
        delivered: "delivered";
    }>;
    receivedAt: z.ZodOptional<z.ZodString>;
    deliveredAt: z.ZodOptional<z.ZodString>;
    receiptRef: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type TourInquiryReceipt = z.infer<typeof TourInquiryReceiptSchema>;
export declare const TourItineraryDaySchema: z.ZodObject<{
    day: z.ZodNumber;
    title: z.ZodString;
    summary: z.ZodString;
}, z.core.$strip>;
export declare const TourItemSchema: z.ZodObject<{
    id: z.ZodString;
    slug: z.ZodString;
    title: z.ZodString;
    destination: z.ZodString;
    durationDays: z.ZodNumber;
    priceFrom: z.ZodNullable<z.ZodObject<{
        amountMinor: z.ZodNumber;
        currency: z.ZodString;
    }, z.core.$strip>>;
    priceMode: z.ZodEnum<{
        from: "from";
        on_request: "on_request";
    }>;
    dates: z.ZodDefault<z.ZodArray<z.ZodString>>;
    inclusions: z.ZodDefault<z.ZodArray<z.ZodString>>;
    exclusions: z.ZodDefault<z.ZodArray<z.ZodString>>;
    itinerary: z.ZodDefault<z.ZodArray<z.ZodObject<{
        day: z.ZodNumber;
        title: z.ZodString;
        summary: z.ZodString;
    }, z.core.$strip>>>;
    gallery: z.ZodDefault<z.ZodArray<z.ZodObject<{
        url: z.ZodString;
        version: z.ZodNumber;
        alt: z.ZodOptional<z.ZodString>;
        width: z.ZodOptional<z.ZodNumber>;
        height: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>>;
    summary: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type TourItem = z.infer<typeof TourItemSchema>;
