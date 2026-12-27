/**
 * Shared Directory contracts for both Local Business directories
 * and Resource/Program directories.
 */
import { z } from 'zod';
export declare const INTAKE_STATUSES: readonly ["open", "closing_soon", "closed", "rolling", "unknown"];
export declare const IntakeStatusSchema: z.ZodEnum<{
    unknown: "unknown";
    rolling: "rolling";
    open: "open";
    closing_soon: "closing_soon";
    closed: "closed";
}>;
export type IntakeStatus = z.infer<typeof IntakeStatusSchema>;
export declare const DirectoryContactsSchema: z.ZodObject<{
    phone: z.ZodOptional<z.ZodString>;
    email: z.ZodOptional<z.ZodString>;
    website: z.ZodOptional<z.ZodString>;
    whatsapp: z.ZodOptional<z.ZodString>;
    address: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type DirectoryContacts = z.infer<typeof DirectoryContactsSchema>;
export declare const LocalBusinessEntrySchema: z.ZodObject<{
    id: z.ZodString;
    slug: z.ZodString;
    name: z.ZodString;
    category: z.ZodString;
    country: z.ZodString;
    region: z.ZodOptional<z.ZodString>;
    city: z.ZodString;
    languages: z.ZodDefault<z.ZodArray<z.ZodString>>;
    contacts: z.ZodDefault<z.ZodObject<{
        phone: z.ZodOptional<z.ZodString>;
        email: z.ZodOptional<z.ZodString>;
        website: z.ZodOptional<z.ZodString>;
        whatsapp: z.ZodOptional<z.ZodString>;
        address: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    geo: z.ZodOptional<z.ZodObject<{
        lat: z.ZodNumber;
        lon: z.ZodNumber;
    }, z.core.$strip>>;
    summary: z.ZodOptional<z.ZodString>;
    verifiedAt: z.ZodString;
    status: z.ZodDefault<z.ZodEnum<{
        active: "active";
        archived: "archived";
        pending_review: "pending_review";
    }>>;
}, z.core.$strip>;
export type LocalBusinessEntry = z.infer<typeof LocalBusinessEntrySchema>;
export declare const ResourceEntrySchema: z.ZodObject<{
    id: z.ZodString;
    slug: z.ZodString;
    title: z.ZodString;
    resourceType: z.ZodString;
    terms: z.ZodString;
    region: z.ZodString;
    costLabel: z.ZodOptional<z.ZodString>;
    benefitLabel: z.ZodOptional<z.ZodString>;
    deadlineAt: z.ZodNullable<z.ZodString>;
    intakeStatus: z.ZodEnum<{
        unknown: "unknown";
        rolling: "rolling";
        open: "open";
        closing_soon: "closing_soon";
        closed: "closed";
    }>;
    sourceName: z.ZodString;
    sourceUrl: z.ZodString;
    applyUrl: z.ZodOptional<z.ZodString>;
    summary: z.ZodOptional<z.ZodString>;
    verifiedAt: z.ZodString;
}, z.core.$strip>;
export type ResourceEntry = z.infer<typeof ResourceEntrySchema>;
/**
 * Determines whether a resource should expose an active "Apply" action.
 * - `closed` / `unknown` → false
 * - `rolling` → true even when `deadlineAt` is `null`
 * - past `deadlineAt` → false
 */
export declare function canApplyToResource(entry: Pick<ResourceEntry, 'intakeStatus' | 'deadlineAt' | 'applyUrl'>, now?: Date): boolean;
