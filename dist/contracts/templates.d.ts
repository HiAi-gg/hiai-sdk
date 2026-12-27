/**
 * Data-only template manifest contract for Studio templates.
 * Strictly forbids functions, inline scripts, event handlers, and arbitrary exec strings.
 */
import { z } from 'zod';
export declare const TEMPLATE_KINDS: readonly ["storefront", "directory-local", "directory-resource", "travel-agency", "personal", "landing"];
export declare const TemplateKindSchema: z.ZodEnum<{
    storefront: "storefront";
    "directory-local": "directory-local";
    "directory-resource": "directory-resource";
    "travel-agency": "travel-agency";
    personal: "personal";
    landing: "landing";
}>;
export type TemplateKind = z.infer<typeof TemplateKindSchema>;
export declare const TemplateRouteSchema: z.ZodObject<{
    path: z.ZodString;
    pageType: z.ZodString;
    required: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
export type TemplateRoute = z.infer<typeof TemplateRouteSchema>;
export declare const TemplateThemePresetSchema: z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    mode: z.ZodEnum<{
        light: "light";
        dark: "dark";
        system: "system";
    }>;
    style: z.ZodEnum<{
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
    }>;
    palette: z.ZodString;
    font: z.ZodEnum<{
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
    }>;
}, z.core.$strip>;
export type TemplateThemePreset = z.infer<typeof TemplateThemePresetSchema>;
export declare const TemplateManifestSchema: z.ZodObject<{
    id: z.ZodString;
    version: z.ZodString;
    kind: z.ZodEnum<{
        storefront: "storefront";
        "directory-local": "directory-local";
        "directory-resource": "directory-resource";
        "travel-agency": "travel-agency";
        personal: "personal";
        landing: "landing";
    }>;
    name: z.ZodString;
    description: z.ZodString;
    compatibleRendererVersions: z.ZodArray<z.ZodString>;
    routes: z.ZodArray<z.ZodObject<{
        path: z.ZodString;
        pageType: z.ZodString;
        required: z.ZodDefault<z.ZodBoolean>;
    }, z.core.$strip>>;
    allowedBlockTypes: z.ZodArray<z.ZodString>;
    blockVariants: z.ZodRecord<z.ZodString, z.ZodArray<z.ZodString>>;
    requiredFields: z.ZodArray<z.ZodString>;
    capabilities: z.ZodArray<z.ZodString>;
    themePresets: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        mode: z.ZodEnum<{
            light: "light";
            dark: "dark";
            system: "system";
        }>;
        style: z.ZodEnum<{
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
        }>;
        palette: z.ZodString;
        font: z.ZodEnum<{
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
        }>;
    }, z.core.$strip>>;
    initialSettings: z.ZodRecord<z.ZodString, z.ZodUnknown>;
}, z.core.$strip>;
export type TemplateManifest = z.infer<typeof TemplateManifestSchema>;
/**
 * Validates that a template manifest is strictly data-only (no functions,
 * scripts, event handlers, or arbitrary exec templates) and conforms to schema.
 */
export declare function assertSafeTemplateManifest(input: unknown): TemplateManifest;
