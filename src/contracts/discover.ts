/**
 * Discover curation, source evidence, and multi-device screenshot contracts.
 */
import { z } from 'zod';

export const DiscoverScreenshotSchema = z.object({
	device: z.enum(['phone', 'desktop']),
	url: z.string().min(1),
	alt: z.string().min(1),
	caption: z.string().min(1),
	platform: z.string().optional(),
	source: z.string().optional(),
	rightsNote: z.string().optional(),
});

export type DiscoverScreenshot = z.infer<typeof DiscoverScreenshotSchema>;

export const DiscoverItemSchema = z.object({
	id: z.string().min(1),
	slug: z.string().min(1),
	kind: z.enum(['website', 'app']),
	curationStatus: z.enum(['directory', 'selected', 'best']).default('directory'),
	isOwnProject: z.boolean().default(false),
	title: z.string().min(1),
	originalUrl: z.string().min(1),
	reviewedAt: z.string().min(1),
	editorBadge: z.string().optional(),
	summary: z.string().min(1),
	audience: z.string().optional(),
	taskSolved: z.string().optional(),
	whatWorks: z.array(z.string()).default([]),
	limitation: z.string().optional(),
	verdict: z.string().optional(),
	coverImage: z.string().min(1),
	screenshots: z.array(DiscoverScreenshotSchema).default([]),
	alternatives: z.array(z.string()).default([]),
	locale: z.string().min(2).max(12).default('en'),
	linkedTemplateId: z.string().optional(),
	linkedBlockId: z.string().optional(),
	tags: z.array(z.string()).default([]),
});

export type DiscoverItem = z.infer<typeof DiscoverItemSchema>;

export const DiscoverCollectionSchema = z.object({
	id: z.string().min(1),
	slug: z.string().min(1),
	title: z.string().min(1),
	description: z.string().min(1),
	takeaway: z.string().optional(),
	itemIds: z.array(z.string().min(1)).default([]),
});

export type DiscoverCollection = z.infer<typeof DiscoverCollectionSchema>;
