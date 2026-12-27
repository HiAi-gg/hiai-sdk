/**
 * Server-only transactional CRM outbox helpers (ported from webs-sdk 8eba736).
 * Install `crm.sql` in a PostgreSQL migration, then attach source triggers OR call
 * `enqueueCrm` / `enqueueTourRequest` inside the site's database transaction.
 */
import { type TourInquiryPayload } from '../contracts/travel';
export declare const CRM_SQL_FILENAME: "crm.sql";
export declare const crmEvents: readonly ["lead_created", "waitlist_joined", "newsletter_subscribed", "newsletter_unsubscribed", "user_registered", "contact_form_submitted", "booking_created", "inquiry_created", "customer_created", "tour_requested"];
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
export declare function enqueueCrm(tx: CrmSqlExecutor, event: CrmFormEvent): Promise<unknown>;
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
export declare function enqueueTourRequest(tx: CrmSqlExecutor, input: EnqueueTourRequestInput): Promise<unknown>;
