/**
 * Composite site binding contracts (`webs-store/1` compatible).
 * Explicitly separates `projectId`, `siteId`, `tenantId`, and `storeId`.
 * `siteId` is ALWAYS preserved as a string (UUIDs, leading-zero IDs like `"007"`,
 * or stringified legacy numeric IDs) — never coerced via `Number(siteId)`.
 */
import { z } from 'zod';
export declare const SiteIdSchema: z.ZodString;
export type SiteId = z.infer<typeof SiteIdSchema>;
export declare const BindingEnvironmentSchema: z.ZodEnum<{
    preview: "preview";
    production: "production";
}>;
export type BindingEnvironment = z.infer<typeof BindingEnvironmentSchema>;
export declare const BindingStatusSchema: z.ZodEnum<{
    active: "active";
    disabled: "disabled";
}>;
export type BindingStatus = z.infer<typeof BindingStatusSchema>;
export declare const SiteBindingSchema: z.ZodObject<{
    bindingId: z.ZodString;
    projectId: z.ZodString;
    siteId: z.ZodString;
    siteSlug: z.ZodString;
    environment: z.ZodEnum<{
        preview: "preview";
        production: "production";
    }>;
    tenantId: z.ZodString;
    storeId: z.ZodString;
    status: z.ZodEnum<{
        active: "active";
        disabled: "disabled";
    }>;
    revision: z.ZodNumber;
    updatedAt: z.ZodString;
}, z.core.$strip>;
export type SiteBinding = z.infer<typeof SiteBindingSchema>;
export declare const CreateBindingRequestSchema: z.ZodObject<{
    operationId: z.ZodString;
    projectId: z.ZodString;
    siteId: z.ZodString;
    siteSlug: z.ZodString;
    environment: z.ZodEnum<{
        preview: "preview";
        production: "production";
    }>;
    storeId: z.ZodOptional<z.ZodString>;
    storeName: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type CreateBindingRequest = z.infer<typeof CreateBindingRequestSchema>;
export declare const BindingLifecycleRequestSchema: z.ZodObject<{
    operationId: z.ZodString;
}, z.core.$strip>;
export type BindingLifecycleRequest = z.infer<typeof BindingLifecycleRequestSchema>;
/**
 * Explicit adapter from legacy numeric `SiteSummary.id` or string `siteId`
 * into the canonical string `SiteId`. Preserves leading zeroes (`"007"` → `"007"`).
 */
export declare function adaptLegacySiteId(id: string | number): string;
/**
 * Returns true if two composite bindings address the exact same isolated resource.
 */
export declare function isSameSiteBindingScope(a: Pick<SiteBinding, 'projectId' | 'siteId' | 'environment' | 'tenantId' | 'storeId'>, b: Pick<SiteBinding, 'projectId' | 'siteId' | 'environment' | 'tenantId' | 'storeId'>): boolean;
