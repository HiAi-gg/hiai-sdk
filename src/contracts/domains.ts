/**
 * Domain verification contracts.
 * Tracks ownership, DNS, route, TLS, and project check as separate stages.
 * Never serializes provider secrets, tokens, or internal/private IP addresses.
 */
import { z } from 'zod';
import { SiteIdSchema } from './bindings';

export const DOMAIN_STAGES = ['ownership', 'dns', 'route', 'tls', 'project_check'] as const;
export const DomainStageSchema = z.enum(DOMAIN_STAGES);
export type DomainStage = z.infer<typeof DomainStageSchema>;

export const DOMAIN_STAGE_STATUSES = ['pending', 'in_progress', 'verified', 'failed', 'unlinked'] as const;
export const DomainStageStatusSchema = z.enum(DOMAIN_STAGE_STATUSES);
export type DomainStageStatus = z.infer<typeof DomainStageStatusSchema>;

export const DomainStageDetailSchema = z.object({
	status: DomainStageStatusSchema,
	checkedAt: z.string().optional(),
	message: z.string().optional(),
	retryable: z.boolean().optional(),
});

export type DomainStageDetail = z.infer<typeof DomainStageDetailSchema>;

export const SuggestedDnsRecordSchema = z.object({
	type: z.enum(['TXT', 'A', 'AAAA', 'CNAME']),
	host: z.string().min(1),
	value: z.string().min(1),
	purpose: z.enum(['ownership', 'root', 'www']),
});

export type SuggestedDnsRecord = z.infer<typeof SuggestedDnsRecordSchema>;

export const DomainVerificationStateSchema = z.object({
	domain: z.string().min(1),
	siteId: SiteIdSchema,
	projectId: z.string().min(1),
	status: DomainStageStatusSchema,
	stages: z.object({
		ownership: DomainStageDetailSchema,
		dns: DomainStageDetailSchema,
		route: DomainStageDetailSchema,
		tls: DomainStageDetailSchema,
		project_check: DomainStageDetailSchema,
	}),
	failedStage: DomainStageSchema.nullable().optional(),
	retryable: z.boolean(),
	checkedAt: z.string().min(1),
	operationId: z.string().min(1),
	suggestedDnsRecords: z.array(SuggestedDnsRecordSchema).default([]),
});

export type DomainVerificationState = z.infer<typeof DomainVerificationStateSchema>;

const FORBIDDEN_DOMAIN_SECRET_KEY_RE =
	/secret|token|api[-_]?key|password|private[-_]?key|credential|internal[-_]?ip|origin[-_]?ip|host[-_]?ip/i;

function isPrivateOrLoopbackIp(value: string): boolean {
	const v = value.trim();
	return (
		/^127\./.test(v) ||
		/^10\./.test(v) ||
		/^192\.168\./.test(v) ||
		/^172\.(1[6-9]|2\d|3[01])\./.test(v) ||
		/^0\./.test(v) ||
		v === '::1' ||
		v.toLowerCase().startsWith('fc') ||
		v.toLowerCase().startsWith('fd')
	);
}

/**
 * Strips any accidental provider secret, token, or private/RFC1918 IP fields
 * before returning domain verification state to Studio or client consumers.
 */
export function sanitizeDomainVerification(raw: Record<string, unknown>): DomainVerificationState {
	const clean: Record<string, unknown> = {};
	for (const [k, v] of Object.entries(raw)) {
		if (FORBIDDEN_DOMAIN_SECRET_KEY_RE.test(k)) continue;
		clean[k] = v;
	}
	if (Array.isArray(clean.suggestedDnsRecords)) {
		clean.suggestedDnsRecords = clean.suggestedDnsRecords.filter((rec) => {
			if (!rec || typeof rec !== 'object') return false;
			const r = rec as Record<string, unknown>;
			if ((r.type === 'A' || r.type === 'AAAA') && typeof r.value === 'string' && isPrivateOrLoopbackIp(r.value)) {
				return false;
			}
			return true;
		});
	}
	return DomainVerificationStateSchema.parse(clean);
}
