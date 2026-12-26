/**
 * Travel Agency catalog and inquiry contracts aligned with `webs-store/1`.
 * - Phone OR email is sufficient (never demands a fake email).
 * - Rejects browser-supplied CRM routing/auth fields (`projectId`, `serviceToken`, etc.).
 * - Distinguishes `accepted` vs delivery status (`not_connected | pending | delivered | failed`) vs receipt.
 * - Receipts omit PII (`name`, `email`, `phone`).
 */
import { z } from 'zod';
import { SdkError } from './errors';
import { MinorMoneySchema, StorefrontMediaSchema } from './storefront';

export const TOUR_EVENT_ID_REGEX = /^[A-Za-z0-9_.-]{8,100}$/;

export const TOUR_DELIVERY_STATUSES = ['not_connected', 'pending', 'delivered', 'failed'] as const;
export const TourDeliveryStatusSchema = z.enum(TOUR_DELIVERY_STATUSES);
export type TourDeliveryStatus = z.infer<typeof TourDeliveryStatusSchema>;

export const FORBIDDEN_BROWSER_CRM_FIELDS = [
	'projectId',
	'crmProject',
	'permissions',
	'serviceToken',
	'authorization',
	'tenantId',
	'storeId',
] as const;

export const TourInquiryPayloadSchema = z
	.object({
		tourId: z.string().min(1),
		tourTitle: z.string().min(1),
		dateFrom: z.string().optional(),
		dateTo: z.string().optional(),
		adults: z.number().int().min(1).max(99).default(2),
		children: z.number().int().min(0).max(99).default(0),
		name: z.string().min(1).max(160),
		phone: z.string().max(40).optional(),
		email: z.string().max(254).optional(),
		channel: z.enum(['site', 'email', 'phone', 'whatsapp']).default('site'),
		source: z.string().min(1).max(120).default('tour-page'),
		locale: z.string().min(2).max(12).default('en'),
		marketingConsent: z.boolean().default(false),
		notes: z.string().max(2000).optional(),
	})
	.superRefine((data, ctx) => {
		const phone = (data.phone ?? '').trim();
		const email = (data.email ?? '').trim();
		if (!phone && !email) {
			ctx.addIssue({
				code: 'custom',
				path: ['phone'],
				message: 'Provide either a phone number or an email address.',
			});
		}
		if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			ctx.addIssue({
				code: 'custom',
				path: ['email'],
				message: 'Enter a valid email address.',
			});
		}
		if (data.dateFrom && data.dateTo && data.dateTo < data.dateFrom) {
			ctx.addIssue({
				code: 'custom',
				path: ['dateTo'],
				message: 'Return date must not be earlier than departure date.',
			});
		}
	});

export type TourInquiryPayload = z.infer<typeof TourInquiryPayloadSchema>;

/**
 * Validates a browser-originated tour inquiry payload and rejects any injected
 * CRM routing, tenant/store scoping, permission, or service token fields.
 */
export function validateBrowserTourInquiry(raw: unknown): TourInquiryPayload {
	if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
		throw new SdkError({
			code: 'validation',
			apiCode: 'VALIDATION_FAILED',
			message: 'Tour inquiry payload must be an object',
		});
	}
	const record = raw as Record<string, unknown>;
	const forbiddenFound = FORBIDDEN_BROWSER_CRM_FIELDS.filter((field) => field in record);
	if (forbiddenFound.length > 0) {
		throw new SdkError({
			code: 'forbidden',
			apiCode: 'VALIDATION_FAILED',
			status: 403,
			message: `Browser tour inquiry cannot specify server-controlled CRM fields: ${forbiddenFound.join(', ')}`,
			issues: forbiddenFound.map((f) => ({ path: f, message: 'Forbidden field in browser payload' })),
		});
	}
	const parsed = TourInquiryPayloadSchema.safeParse(record);
	if (!parsed.success) {
		throw new SdkError({
			code: 'validation',
			apiCode: 'VALIDATION_FAILED',
			status: 422,
			message: parsed.error.issues[0]?.message ?? 'Invalid tour inquiry payload',
			issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message, code: i.code })),
		});
	}
	return parsed.data;
}

/**
 * Privacy-safe tour request receipt — explicitly omits contact PII (`name`, `email`, `phone`).
 */
export const TourInquiryReceiptSchema = z.object({
	eventId: z.string().regex(TOUR_EVENT_ID_REGEX, 'eventId must be 8..100 chars of [A-Za-z0-9_.-]'),
	accepted: z.boolean(),
	status: TourDeliveryStatusSchema,
	receivedAt: z.string().optional(),
	deliveredAt: z.string().optional(),
	receiptRef: z.string().optional(),
});

export type TourInquiryReceipt = z.infer<typeof TourInquiryReceiptSchema>;

export const TourItineraryDaySchema = z.object({
	day: z.number().int().positive(),
	title: z.string().min(1),
	summary: z.string().min(1),
});

export const TourItemSchema = z.object({
	id: z.string().min(1),
	slug: z.string().min(1),
	title: z.string().min(1),
	destination: z.string().min(1),
	durationDays: z.number().int().positive(),
	priceFrom: MinorMoneySchema.nullable(),
	priceMode: z.enum(['from', 'on_request']),
	dates: z.array(z.string().min(1)).default([]),
	inclusions: z.array(z.string().min(1)).default([]),
	exclusions: z.array(z.string().min(1)).default([]),
	itinerary: z.array(TourItineraryDaySchema).default([]),
	gallery: z.array(StorefrontMediaSchema).default([]),
	summary: z.string().optional(),
});

export type TourItem = z.infer<typeof TourItemSchema>;
