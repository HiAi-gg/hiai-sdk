/**
 * Discover curation, source evidence, and multi-device screenshot contracts.
 */
import { z } from 'zod';
export declare const DiscoverScreenshotSchema: z.ZodObject<{
    device: z.ZodEnum<{
        phone: "phone";
        desktop: "desktop";
    }>;
    url: z.ZodString;
    alt: z.ZodString;
    caption: z.ZodString;
    platform: z.ZodOptional<z.ZodString>;
    source: z.ZodOptional<z.ZodString>;
    rightsNote: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type DiscoverScreenshot = z.infer<typeof DiscoverScreenshotSchema>;
export declare const DiscoverItemSchema: z.ZodObject<{
    id: z.ZodString;
    slug: z.ZodString;
    kind: z.ZodEnum<{
        website: "website";
        app: "app";
    }>;
    curationStatus: z.ZodDefault<z.ZodEnum<{
        selected: "selected";
        directory: "directory";
        best: "best";
    }>>;
    isOwnProject: z.ZodDefault<z.ZodBoolean>;
    title: z.ZodString;
    originalUrl: z.ZodString;
    reviewedAt: z.ZodString;
    editorBadge: z.ZodOptional<z.ZodString>;
    summary: z.ZodString;
    audience: z.ZodOptional<z.ZodString>;
    taskSolved: z.ZodOptional<z.ZodString>;
    whatWorks: z.ZodDefault<z.ZodArray<z.ZodString>>;
    limitation: z.ZodOptional<z.ZodString>;
    verdict: z.ZodOptional<z.ZodString>;
    coverImage: z.ZodString;
    screenshots: z.ZodDefault<z.ZodArray<z.ZodObject<{
        device: z.ZodEnum<{
            phone: "phone";
            desktop: "desktop";
        }>;
        url: z.ZodString;
        alt: z.ZodString;
        caption: z.ZodString;
        platform: z.ZodOptional<z.ZodString>;
        source: z.ZodOptional<z.ZodString>;
        rightsNote: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    alternatives: z.ZodDefault<z.ZodArray<z.ZodString>>;
    locale: z.ZodDefault<z.ZodString>;
    linkedTemplateId: z.ZodOptional<z.ZodString>;
    linkedBlockId: z.ZodOptional<z.ZodString>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
export type DiscoverItem = z.infer<typeof DiscoverItemSchema>;
export declare const DiscoverCollectionSchema: z.ZodObject<{
    id: z.ZodString;
    slug: z.ZodString;
    title: z.ZodString;
    description: z.ZodString;
    takeaway: z.ZodOptional<z.ZodString>;
    itemIds: z.ZodDefault<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
export type DiscoverCollection = z.infer<typeof DiscoverCollectionSchema>;
