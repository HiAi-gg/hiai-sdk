/**
 * Server-only transactional CRM outbox helpers (ported from webs-sdk 8eba736).
 * Install `crm.sql` in a PostgreSQL migration, then attach source triggers OR call
 * `enqueueCrm` / `enqueueTourRequest` inside the site's database transaction.
 */
import { TOUR_EVENT_ID_REGEX, type TourInquiryPayload } from '../contracts/travel';

export const CRM_SQL_FILENAME = 'crm.sql' as const;

export const crmEvents = [
	'lead_created',
	'waitlist_joined',
	'newsletter_subscribed',
	'newsletter_unsubscribed',
	'user_registered',
	'contact_form_submitted',
	'booking_created',
	'inquiry_created',
	'customer_created',
	'tour_requested',
] as const;

export type CrmFormEventType = (typeof crmEvents)[number];

export type CrmFormEvent = {
	eventId: string;
	type: CrmFormEventType;
	email: string;
	originalCreatedAt: string;
	source: string;
	externalId?: string;
	formId?: string;
	name?: string;
	company?: string;
	phone?: string;
	sourceUrl?: string;
	referrer?: string;
	locale?: string;
	country?: string;
	utm?: Partial<Record<'utm_source' | 'utm_medium' | 'utm_campaign' | 'utm_term' | 'utm_content', string>>;
	consent?: boolean;
	consentAt?: string;
	consentSource?: string;
	consentVersion?: string;
	unsubscribedAt?: string;
};

export type CrmSqlExecutor = (sql: string, values: string[]) => Promise<unknown>;

/**
 * Inserts a validated CRM event into `webs_crm.outbox` within the caller's DB transaction.
 * The bridge derives `projectId` from its DB binding — never trust browser-supplied project/consent flags.
 */
export async function enqueueCrm(tx: CrmSqlExecutor, event: CrmFormEvent) {
	const email = event.email.trim().toLowerCase();
	if (
		!crmEvents.includes(event.type) ||
		!event.eventId.trim() ||
		!event.source ||
		!Number.isFinite(Date.parse(event.originalCreatedAt)) ||
		!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
	) {
		throw new Error('invalid_crm_event');
	}
	if (
		event.type === 'newsletter_subscribed' &&
		!(
			event.consent === true &&
			event.consentSource &&
			event.consentAt &&
			Number.isFinite(Date.parse(event.consentAt)) &&
			!event.unsubscribedAt
		)
	) {
		throw new Error('missing_consent_evidence');
	}
	if (event.type === 'newsletter_unsubscribed' && !event.unsubscribedAt) {
		throw new Error('missing_unsubscribe_date');
	}
	const {
		eventId,
		type,
		originalCreatedAt,
		source,
		externalId,
		formId,
		name,
		company,
		phone,
		locale,
		country,
		consent,
		consentAt,
		consentSource,
		consentVersion,
		unsubscribedAt,
	} = event;
	const clean = (s?: string) => s?.split(/[?#]/)[0];
	const utm = Object.fromEntries(
		Object.entries(event.utm ?? {}).filter(
			([k, v]) => /^utm_(source|medium|campaign|term|content)$/.test(k) && typeof v === 'string',
		),
	);
	const payload = JSON.stringify({
		eventId,
		type,
		email,
		originalCreatedAt,
		source,
		externalId,
		formId,
		name,
		company,
		phone,
		locale,
		country,
		consent,
		consentAt,
		consentSource,
		consentVersion,
		unsubscribedAt,
		sourceUrl: clean(event.sourceUrl),
		referrer: clean(event.referrer),
		utm,
	});
	return tx(
		'insert into webs_crm.outbox(event_id,payload) values($1,$2::jsonb) on conflict(event_id) do nothing',
		[eventId, payload],
	);
}

export interface EnqueueTourRequestInput {
	siteId: string;
	environment: 'preview' | 'production';
	eventId: string;
	inquiry: TourInquiryPayload;
}

/**
 * Invokes `webs_crm.tour_request(siteId, env, eventId, payload)` inside the site's transaction.
 * Phone OR email is sufficient — never fabricates a placeholder email.
 * Never sets newsletter subscription consent.
 */
export async function enqueueTourRequest(tx: CrmSqlExecutor, input: EnqueueTourRequestInput) {
	if (!input.siteId.trim() || !TOUR_EVENT_ID_REGEX.test(input.eventId)) {
		throw new Error('invalid_tour_event');
	}
	const phone = input.inquiry.phone?.trim() || null;
	const email = input.inquiry.email?.trim().toLowerCase() || null;
	if (!phone && !email) {
		throw new Error('missing_tour_contact');
	}
	const payload = JSON.stringify({
		tourId: input.inquiry.tourId,
		tourTitle: input.inquiry.tourTitle,
		dateFrom: input.inquiry.dateFrom ?? null,
		dateTo: input.inquiry.dateTo ?? null,
		adults: String(input.inquiry.adults),
		children: String(input.inquiry.children),
		name: input.inquiry.name,
		phone,
		email,
		channel: input.inquiry.channel,
		source: input.inquiry.source,
		locale: input.inquiry.locale,
	});
	return tx('select webs_crm.tour_request($1, $2, $3, $4::jsonb)', [
		input.siteId,
		input.environment,
		input.eventId,
		payload,
	]);
}
