/**
 * Composite site binding contracts (`webs-store/1` compatible).
 * Explicitly separates `projectId`, `siteId`, `tenantId`, and `storeId`.
 * `siteId` is ALWAYS preserved as a string (UUIDs, leading-zero IDs like `"007"`,
 * or stringified legacy numeric IDs) — never coerced via `Number(siteId)`.
 */
import { z } from 'zod';
import { SdkError } from './errors';

export const SiteIdSchema = z
	.string()
	.min(1)
	.max(128)
	.refine((v) => v.trim() === v && v.length > 0, 'siteId must not have leading/trailing whitespace');

export type SiteId = z.infer<typeof SiteIdSchema>;

export const BindingEnvironmentSchema = z.enum(['preview', 'production']);
export type BindingEnvironment = z.infer<typeof BindingEnvironmentSchema>;

export const BindingStatusSchema = z.enum(['active', 'disabled']);
export type BindingStatus = z.infer<typeof BindingStatusSchema>;

export const SiteBindingSchema = z.object({
	bindingId: z.string().min(1),
	projectId: z.string().min(1),
	siteId: SiteIdSchema,
	siteSlug: z.string().min(1),
	environment: BindingEnvironmentSchema,
	tenantId: z.string().min(1),
	storeId: z.string().min(1),
	status: BindingStatusSchema,
	revision: z.number().int().nonnegative(),
	updatedAt: z.string().min(1),
});

export type SiteBinding = z.infer<typeof SiteBindingSchema>;

export const CreateBindingRequestSchema = z.object({
	operationId: z.string().min(1).max(160),
	projectId: z.string().min(1),
	siteId: SiteIdSchema,
	siteSlug: z.string().min(1),
	environment: BindingEnvironmentSchema,
	storeId: z.string().min(1).optional(),
	storeName: z.string().min(1).max(200).optional(),
});

export type CreateBindingRequest = z.infer<typeof CreateBindingRequestSchema>;

export const BindingLifecycleRequestSchema = z.object({
	operationId: z.string().min(1).max(160),
});

export type BindingLifecycleRequest = z.infer<typeof BindingLifecycleRequestSchema>;

/**
 * Explicit adapter from legacy numeric `SiteSummary.id` or string `siteId`
 * into the canonical string `SiteId`. Preserves leading zeroes (`"007"` → `"007"`).
 */
export function adaptLegacySiteId(id: string | number): string {
	if (typeof id === 'number') {
		if (!Number.isFinite(id) || !Number.isInteger(id) || id < 0) {
			throw new SdkError({
				code: 'validation',
				apiCode: 'VALIDATION_FAILED',
				message: `Invalid legacy numeric siteId: ${String(id)}`,
				issues: [{ path: 'siteId', message: 'Expected a non-negative integer or non-empty string' }],
			});
		}
		return String(id);
	}
	const trimmed = id.trim();
	if (!trimmed) {
		throw new SdkError({
			code: 'validation',
			apiCode: 'VALIDATION_FAILED',
			message: 'siteId must be a non-empty string',
			issues: [{ path: 'siteId', message: 'Required non-empty string' }],
		});
	}
	return trimmed;
}

/**
 * Returns true if two composite bindings address the exact same isolated resource.
 */
export function isSameSiteBindingScope(
	a: Pick<SiteBinding, 'projectId' | 'siteId' | 'environment' | 'tenantId' | 'storeId'>,
	b: Pick<SiteBinding, 'projectId' | 'siteId' | 'environment' | 'tenantId' | 'storeId'>,
): boolean {
	return (
		a.projectId === b.projectId &&
		a.siteId === b.siteId &&
		a.environment === b.environment &&
		a.tenantId === b.tenantId &&
		a.storeId === b.storeId
	);
}
