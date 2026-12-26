/**
 * Shared Directory contracts for both Local Business directories
 * and Resource/Program directories.
 */
import { z } from 'zod';

export const INTAKE_STATUSES = ['open', 'closing_soon', 'closed', 'rolling', 'unknown'] as const;
export const IntakeStatusSchema = z.enum(INTAKE_STATUSES);
export type IntakeStatus = z.infer<typeof IntakeStatusSchema>;

export const DirectoryContactsSchema = z.object({
	phone: z.string().optional(),
	email: z.string().optional(),
	website: z.string().optional(),
	whatsapp: z.string().optional(),
	address: z.string().optional(),
});

export type DirectoryContacts = z.infer<typeof DirectoryContactsSchema>;

export const LocalBusinessEntrySchema = z.object({
	id: z.string().min(1),
	slug: z.string().min(1),
	name: z.string().min(1),
	category: z.string().min(1),
	country: z.string().min(2).max(2),
	region: z.string().optional(),
	city: z.string().min(1),
	languages: z.array(z.string().min(2).max(12)).default([]),
	contacts: DirectoryContactsSchema.default({}),
	geo: z
		.object({
			lat: z.number().min(-90).max(90),
			lon: z.number().min(-180).max(180),
		})
		.optional(),
	summary: z.string().optional(),
	verifiedAt: z.string().min(1),
	status: z.enum(['active', 'pending_review', 'archived']).default('active'),
});

export type LocalBusinessEntry = z.infer<typeof LocalBusinessEntrySchema>;

export const ResourceEntrySchema = z.object({
	id: z.string().min(1),
	slug: z.string().min(1),
	title: z.string().min(1),
	resourceType: z.string().min(1),
	terms: z.string().min(1),
	region: z.string().min(1),
	costLabel: z.string().optional(),
	benefitLabel: z.string().optional(),
	deadlineAt: z.string().nullable(),
	intakeStatus: IntakeStatusSchema,
	sourceName: z.string().min(1),
	sourceUrl: z.string().min(1),
	applyUrl: z.string().optional(),
	summary: z.string().optional(),
	verifiedAt: z.string().min(1),
});

export type ResourceEntry = z.infer<typeof ResourceEntrySchema>;

/**
 * Determines whether a resource should expose an active "Apply" action.
 * - `closed` / `unknown` → false
 * - `rolling` → true even when `deadlineAt` is `null`
 * - past `deadlineAt` → false
 */
export function canApplyToResource(
	entry: Pick<ResourceEntry, 'intakeStatus' | 'deadlineAt' | 'applyUrl'>,
	now: Date = new Date(),
): boolean {
	if (entry.intakeStatus === 'closed' || entry.intakeStatus === 'unknown') return false;
	if (entry.deadlineAt) {
		const deadline = new Date(entry.deadlineAt);
		if (!Number.isNaN(deadline.getTime()) && deadline.getTime() < now.getTime()) {
			return false;
		}
	}
	return entry.intakeStatus === 'open' || entry.intakeStatus === 'closing_soon' || entry.intakeStatus === 'rolling';
}
