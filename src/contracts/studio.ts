/**
 * Studio site lifecycle contracts (`/api/sites/*`):
 * template creation, safe config duplication, optimistic-concurrency drafts,
 * atomic publish/rollback, revision history, and idempotency semantics.
 */
import { z } from 'zod';
import { SdkError } from './errors';
import { SiteIdSchema } from './bindings';
import { ThemePreferencesSchema } from './prefs';

/** Modern Studio sites API prefix (coexists with legacy `/api/v1/sites`). */
export const STUDIO_SITES_API_PREFIX = '/api/sites' as const;

export const CreateSiteFromTemplateRequestSchema = z.object({
	templateId: z.string().min(1),
	templateVersion: z.string().min(1),
	name: z.string().min(1).max(160),
	slug: z
		.string()
		.min(1)
		.max(120)
		.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be lowercase alphanumeric kebab-case'),
	defaultLanguage: z.string().min(2).max(12).default('en'),
	market: z.enum(['eu', 'gb', 'ca', 'us', 'br']).optional(),
	themePresetId: z.string().min(1).optional(),
});

export type CreateSiteFromTemplateRequest = z.infer<typeof CreateSiteFromTemplateRequestSchema>;

export const DuplicateSiteConfigSourceSchema = z.object({
	templateId: z.string().min(1),
	templateVersion: z.string().min(1),
	blockOrder: z.array(z.string().min(1)),
	blockVariants: z.record(z.string(), z.string().min(1)),
	displaySettings: z.record(z.string(), z.unknown()).default({}),
	pages: z
		.array(
			z.object({
				slug: z.string().min(1),
				title: z.string().min(1),
				blockTypes: z.array(z.string().min(1)).default([]),
			}),
		)
		.default([]),
});

export type DuplicatedSiteConfig = z.infer<typeof DuplicateSiteConfigSourceSchema>;

export const DuplicateSiteConfigRequestSchema = z.object({
	sourceSiteId: SiteIdSchema,
	targetName: z.string().min(1).max(160),
	targetSlug: z
		.string()
		.min(1)
		.max(120)
		.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
	idempotencyKey: z.string().min(8).max(160).optional(),
});

export type DuplicateSiteConfigRequest = z.infer<typeof DuplicateSiteConfigRequestSchema>;

/** Keys that are ALWAYS stripped when duplicating a site configuration. */
export const FORBIDDEN_DUPLICATE_FIELDS = [
	'domains',
	'domain',
	'brandAssets',
	'products',
	'offers',
	'collections',
	'analyticsIds',
	'analytics',
	'secrets',
	'keys',
	'apiKeys',
	'tokens',
	'crm',
	'subscriptions',
	'affiliateIds',
	'affiliate',
	'customers',
	'contacts',
	'tenantId',
	'storeId',
	'projectId',
	'siteId',
] as const;

/**
 * Allowlists ONLY structural configuration (`templateId`, `templateVersion`,
 * `blockOrder`, `blockVariants`, `displaySettings`, and empty page skeletons).
 * Strips all tenant/project data, domains, secrets, products, CRM, and analytics.
 */
export function sanitizeDuplicatedSiteConfig(source: Record<string, unknown>): DuplicatedSiteConfig {
	const rawPages = Array.isArray(source.pages) ? source.pages : [];
	const emptySkeletonPages = rawPages
		.filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
		.map((p) => ({
			slug: typeof p.slug === 'string' && p.slug.trim() ? p.slug.trim() : 'home',
			title: typeof p.title === 'string' && p.title.trim() ? p.title.trim() : 'Page',
			blockTypes: Array.isArray(p.blockTypes)
				? p.blockTypes.filter((b): b is string => typeof b === 'string' && b.length > 0)
				: [],
		}));

	const rawDisplay =
		source.displaySettings && typeof source.displaySettings === 'object' && !Array.isArray(source.displaySettings)
			? (source.displaySettings as Record<string, unknown>)
			: {};
	const cleanDisplay: Record<string, unknown> = {};
	const forbiddenSet = new Set<string>(FORBIDDEN_DUPLICATE_FIELDS);
	for (const [k, v] of Object.entries(rawDisplay)) {
		if (!forbiddenSet.has(k)) cleanDisplay[k] = v;
	}

	return DuplicateSiteConfigSourceSchema.parse({
		templateId: source.templateId,
		templateVersion: source.templateVersion,
		blockOrder: Array.isArray(source.blockOrder) ? source.blockOrder : [],
		blockVariants:
			source.blockVariants && typeof source.blockVariants === 'object' && !Array.isArray(source.blockVariants)
				? source.blockVariants
				: {},
		displaySettings: cleanDisplay,
		pages: emptySkeletonPages,
	});
}

export const StudioBlockSchema = z.object({
	id: z.union([z.string().min(1), z.number().int()]),
	type: z.string().min(1),
	variant: z.string().min(1).optional(),
	order: z.number().int().nonnegative(),
	visible: z.boolean().default(true),
	content: z.record(z.string(), z.unknown()).default({}),
	settings: z.record(z.string(), z.unknown()).default({}),
});

export type StudioBlock = z.infer<typeof StudioBlockSchema>;

export const SaveDraftRequestSchema = z.object({
	siteId: SiteIdSchema,
	expectedRevision: z.number().int().nonnegative(),
	blocks: z.array(StudioBlockSchema),
	settings: z.record(z.string(), z.unknown()).default({}),
	theme: ThemePreferencesSchema.optional(),
	idempotencyKey: z.string().min(8).max(160).optional(),
});

export type SaveDraftRequest = z.infer<typeof SaveDraftRequestSchema>;

export const SaveDraftConflictSchema = z.object({
	error: z.literal('REVISION_CONFLICT'),
	currentRevision: z.number().int().nonnegative(),
	serverUpdatedAt: z.string().min(1),
});

export type SaveDraftConflict = z.infer<typeof SaveDraftConflictSchema>;

export const PublishSiteRequestSchema = z.object({
	siteId: SiteIdSchema,
	revision: z.number().int().nonnegative(),
	templateVersion: z.string().min(1),
	rendererVersion: z.string().min(1),
	idempotencyKey: z.string().min(8).max(160),
});

export type PublishSiteRequest = z.infer<typeof PublishSiteRequestSchema>;

export const SiteRevisionSummarySchema = z.object({
	revision: z.number().int().nonnegative(),
	status: z.enum(['draft', 'published', 'archived', 'rolled_back']),
	templateVersion: z.string().min(1),
	rendererVersion: z.string().min(1),
	createdAt: z.string().min(1),
	publishedAt: z.string().nullable().optional(),
	note: z.string().optional(),
});

export type SiteRevisionSummary = z.infer<typeof SiteRevisionSummarySchema>;

export const RollbackSiteRequestSchema = z.object({
	siteId: SiteIdSchema,
	targetRevision: z.number().int().nonnegative(),
	idempotencyKey: z.string().min(8).max(160),
});

export type RollbackSiteRequest = z.infer<typeof RollbackSiteRequestSchema>;

function canonicalizeForHash(value: unknown): string {
	if (value === null || typeof value !== 'object') return JSON.stringify(value);
	if (Array.isArray(value)) return `[${value.map(canonicalizeForHash).join(',')}]`;
	const keys = Object.keys(value as Record<string, unknown>).sort();
	return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalizeForHash((value as Record<string, unknown>)[k])}`).join(',')}}`;
}

/**
 * Reference idempotency store:
 * - same key + identical canonical body → replay stored response (`replayed: true`)
 * - same key + different body → throws `SdkError` (`conflict` / `OPERATION_PAYLOAD_MISMATCH`)
 */
export class InMemoryIdempotencyStore<TResponse = unknown> {
	private readonly entries = new Map<string, { fingerprint: string; response: TResponse }>();

	execute(key: string, payload: unknown, produce: () => TResponse): { response: TResponse; replayed: boolean } {
		const fingerprint = canonicalizeForHash(payload);
		const existing = this.entries.get(key);
		if (existing) {
			if (existing.fingerprint !== fingerprint) {
				throw new SdkError({
					code: 'conflict',
					apiCode: 'OPERATION_PAYLOAD_MISMATCH',
					status: 409,
					message: `Idempotency key "${key}" was already used with a different payload`,
				});
			}
			return { response: existing.response, replayed: true };
		}
		const response = produce();
		this.entries.set(key, { fingerprint, response });
		return { response, replayed: false };
	}

	has(key: string): boolean {
		return this.entries.has(key);
	}
}
