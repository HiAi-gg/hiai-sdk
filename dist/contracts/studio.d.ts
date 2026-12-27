/**
 * Studio site lifecycle contracts (`/api/sites/*`):
 * template creation, safe config duplication, optimistic-concurrency drafts,
 * atomic publish/rollback, revision history, and idempotency semantics.
 */
import { z } from 'zod';
/** Modern Studio sites API prefix (coexists with legacy `/api/v1/sites`). */
export declare const STUDIO_SITES_API_PREFIX: "/api/sites";
export declare const CreateSiteFromTemplateRequestSchema: z.ZodObject<{
    templateId: z.ZodString;
    templateVersion: z.ZodString;
    name: z.ZodString;
    slug: z.ZodString;
    defaultLanguage: z.ZodDefault<z.ZodString>;
    market: z.ZodOptional<z.ZodEnum<{
        eu: "eu";
        gb: "gb";
        ca: "ca";
        us: "us";
        br: "br";
    }>>;
    themePresetId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type CreateSiteFromTemplateRequest = z.infer<typeof CreateSiteFromTemplateRequestSchema>;
export declare const DuplicateSiteConfigSourceSchema: z.ZodObject<{
    templateId: z.ZodString;
    templateVersion: z.ZodString;
    blockOrder: z.ZodArray<z.ZodString>;
    blockVariants: z.ZodRecord<z.ZodString, z.ZodString>;
    displaySettings: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    pages: z.ZodDefault<z.ZodArray<z.ZodObject<{
        slug: z.ZodString;
        title: z.ZodString;
        blockTypes: z.ZodDefault<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export type DuplicatedSiteConfig = z.infer<typeof DuplicateSiteConfigSourceSchema>;
export declare const DuplicateSiteConfigRequestSchema: z.ZodObject<{
    sourceSiteId: z.ZodString;
    targetName: z.ZodString;
    targetSlug: z.ZodString;
    idempotencyKey: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type DuplicateSiteConfigRequest = z.infer<typeof DuplicateSiteConfigRequestSchema>;
/** Keys that are ALWAYS stripped when duplicating a site configuration. */
export declare const FORBIDDEN_DUPLICATE_FIELDS: readonly ["domains", "domain", "brandAssets", "products", "offers", "collections", "analyticsIds", "analytics", "secrets", "keys", "apiKeys", "tokens", "crm", "subscriptions", "affiliateIds", "affiliate", "customers", "contacts", "tenantId", "storeId", "projectId", "siteId"];
/**
 * Allowlists ONLY structural configuration (`templateId`, `templateVersion`,
 * `blockOrder`, `blockVariants`, `displaySettings`, and empty page skeletons).
 * Strips all tenant/project data, domains, secrets, products, CRM, and analytics.
 */
export declare function sanitizeDuplicatedSiteConfig(source: Record<string, unknown>): DuplicatedSiteConfig;
export declare const StudioBlockSchema: z.ZodObject<{
    id: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
    type: z.ZodString;
    variant: z.ZodOptional<z.ZodString>;
    order: z.ZodNumber;
    visible: z.ZodDefault<z.ZodBoolean>;
    content: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    settings: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, z.core.$strip>;
export type StudioBlock = z.infer<typeof StudioBlockSchema>;
export declare const SaveDraftRequestSchema: z.ZodObject<{
    siteId: z.ZodString;
    expectedRevision: z.ZodNumber;
    blocks: z.ZodArray<z.ZodObject<{
        id: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
        type: z.ZodString;
        variant: z.ZodOptional<z.ZodString>;
        order: z.ZodNumber;
        visible: z.ZodDefault<z.ZodBoolean>;
        content: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        settings: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, z.core.$strip>>;
    settings: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    theme: z.ZodOptional<z.ZodObject<{
        mode: z.ZodDefault<z.ZodEnum<{
            light: "light";
            dark: "dark";
            system: "system";
        }>>;
        style: z.ZodDefault<z.ZodEnum<{
            pop: "pop";
            hiai: "hiai";
            glass: "glass";
            material: "material";
            minimal: "minimal";
            brutal: "brutal";
            editorial: "editorial";
            cyber: "cyber";
            chamfer: "chamfer";
            clay: "clay";
            wire: "wire";
        }>>;
        palette: z.ZodDefault<z.ZodString>;
        font: z.ZodDefault<z.ZodEnum<{
            hiai: "hiai";
            editorial: "editorial";
            broadcast: "broadcast";
            modern: "modern";
            jakarta: "jakarta";
            tech: "tech";
            storybook: "storybook";
            travel: "travel";
            friendly: "friendly";
            atlas: "atlas";
            poster: "poster";
            luxury: "luxury";
            comic: "comic";
        }>>;
        density: z.ZodDefault<z.ZodEnum<{
            pop: "pop";
            default: "default";
            broadcast: "broadcast";
        }>>;
        emojiSet: z.ZodDefault<z.ZodEnum<{
            native: "native";
            sensa: "sensa";
            emojitwo: "emojitwo";
            lark: "lark";
            dotto: "dotto";
            "fun-emoji": "fun-emoji";
            "iconic-drills": "iconic-drills";
            beedii: "beedii";
        }>>;
        scrollbar: z.ZodDefault<z.ZodEnum<{
            default: "default";
            bold: "bold";
            thin: "thin";
            accent: "accent";
            hidden: "hidden";
        }>>;
        width: z.ZodDefault<z.ZodEnum<{
            compact: "compact";
            standard: "standard";
            wide: "wide";
        }>>;
        radius: z.ZodDefault<z.ZodEnum<{
            sharp: "sharp";
            balanced: "balanced";
            rounded: "rounded";
            pill: "pill";
        }>>;
        motion: z.ZodDefault<z.ZodEnum<{
            full: "full";
            reduced: "reduced";
            none: "none";
        }>>;
        componentVariant: z.ZodDefault<z.ZodEnum<{
            v1: "v1";
            v2: "v2";
        }>>;
    }, z.core.$strip>>;
    idempotencyKey: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type SaveDraftRequest = z.infer<typeof SaveDraftRequestSchema>;
export declare const SaveDraftConflictSchema: z.ZodObject<{
    error: z.ZodLiteral<"REVISION_CONFLICT">;
    currentRevision: z.ZodNumber;
    serverUpdatedAt: z.ZodString;
}, z.core.$strip>;
export type SaveDraftConflict = z.infer<typeof SaveDraftConflictSchema>;
export declare const PublishSiteRequestSchema: z.ZodObject<{
    siteId: z.ZodString;
    revision: z.ZodNumber;
    templateVersion: z.ZodString;
    rendererVersion: z.ZodString;
    idempotencyKey: z.ZodString;
}, z.core.$strip>;
export type PublishSiteRequest = z.infer<typeof PublishSiteRequestSchema>;
export declare const SiteRevisionSummarySchema: z.ZodObject<{
    revision: z.ZodNumber;
    status: z.ZodEnum<{
        published: "published";
        draft: "draft";
        archived: "archived";
        rolled_back: "rolled_back";
    }>;
    templateVersion: z.ZodString;
    rendererVersion: z.ZodString;
    createdAt: z.ZodString;
    publishedAt: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    note: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type SiteRevisionSummary = z.infer<typeof SiteRevisionSummarySchema>;
export declare const RollbackSiteRequestSchema: z.ZodObject<{
    siteId: z.ZodString;
    targetRevision: z.ZodNumber;
    idempotencyKey: z.ZodString;
}, z.core.$strip>;
export type RollbackSiteRequest = z.infer<typeof RollbackSiteRequestSchema>;
/**
 * Reference idempotency store:
 * - same key + identical canonical body → replay stored response (`replayed: true`)
 * - same key + different body → throws `SdkError` (`conflict` / `OPERATION_PAYLOAD_MISMATCH`)
 */
export declare class InMemoryIdempotencyStore<TResponse = unknown> {
    private readonly entries;
    execute(key: string, payload: unknown, produce: () => TResponse): {
        response: TResponse;
        replayed: boolean;
    };
    has(key: string): boolean;
}
