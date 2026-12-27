/** Visitor chrome prefs. UI duplicates the key names (no ui↔sdk dep). */
import { z } from 'zod';
export declare const HIAI_THEME_STORAGE_KEY: "hiai-theme";
export declare const HIAI_LANGUAGE_STORAGE_KEY: "hiai-language";
export declare const THEME_MODES: readonly ["light", "dark", "system"];
export declare const THEME_STYLES: readonly ["hiai", "glass", "material", "minimal", "brutal", "editorial", "cyber", "pop", "chamfer", "clay", "wire"];
export declare const THEME_DENSITIES: readonly ["default", "pop", "broadcast"];
export declare const LAYOUT_WIDTHS: readonly ["compact", "standard", "wide"];
export declare const CORNER_RADII: readonly ["sharp", "balanced", "rounded", "pill"];
export declare const MOTION_LEVELS: readonly ["full", "reduced", "none"];
export declare const COMPONENT_VARIANT_IDS: readonly ["v1", "v2"];
export declare const SCROLLBAR_STYLES: readonly ["default", "thin", "bold", "accent", "hidden"];
export declare const FONT_PRESET_IDS: readonly ["hiai", "modern", "jakarta", "tech", "broadcast", "editorial", "storybook", "travel", "friendly", "atlas", "poster", "luxury", "comic"];
export declare const EMOJI_PACK_IDS: readonly ["native", "sensa", "emojitwo", "lark", "dotto", "fun-emoji", "iconic-drills", "beedii"];
export declare const FLOATING_DOCK_POSITIONS: readonly ["bottom-right", "bottom-left"];
export declare const ThemePreferencesSchema: z.ZodObject<{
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
}, z.core.$strip>;
export type ThemePreferences = z.infer<typeof ThemePreferencesSchema>;
export type LayoutWidth = (typeof LAYOUT_WIDTHS)[number];
export type CornerRadius = (typeof CORNER_RADII)[number];
export type MotionLevel = (typeof MOTION_LEVELS)[number];
export type ComponentVariantId = (typeof COMPONENT_VARIANT_IDS)[number];
/** Brand-level theme defaults defined by the site owner in Studio. */
export declare const BrandThemeDefaultsSchema: z.ZodObject<{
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
}, z.core.$strip>;
export type BrandThemeDefaults = z.infer<typeof BrandThemeDefaultsSchema>;
/** Visitor-overridable preferences (cannot override brand identity layout/variant). */
export declare const VisitorThemePrefsSchema: z.ZodObject<{
    mode: z.ZodOptional<z.ZodEnum<{
        light: "light";
        dark: "dark";
        system: "system";
    }>>;
    motion: z.ZodOptional<z.ZodEnum<{
        full: "full";
        reduced: "reduced";
        none: "none";
    }>>;
    scrollbar: z.ZodOptional<z.ZodEnum<{
        default: "default";
        bold: "bold";
        thin: "thin";
        accent: "accent";
        hidden: "hidden";
    }>>;
}, z.core.$strip>;
export type VisitorThemePrefs = z.infer<typeof VisitorThemePrefsSchema>;
export declare function mergeBrandAndVisitorPrefs(brand: BrandThemeDefaults, visitor?: VisitorThemePrefs): ThemePreferences;
/**
 * Reads unknown legacy theme preferences without throwing.
 * Unrecognized legacy values fall back safely and emit warnings.
 */
export declare function parseLegacyThemePrefsSafe(raw: unknown): {
    prefs: Partial<ThemePreferences>;
    warnings: string[];
};
/**
 * Strictly validates a theme configuration for publishing a new site revision.
 * Rejects incompatible values with exact field paths.
 */
export declare function validatePublishThemeConfig(raw: unknown): {
    ok: true;
    data: ThemePreferences;
} | {
    ok: false;
    issues: Array<{
        path: string;
        message: string;
    }>;
};
export type FloatingDockPosition = (typeof FLOATING_DOCK_POSITIONS)[number];
export declare function parseThemePreferencesCookie(cookieHeader: string | null | undefined, key?: string): Partial<ThemePreferences>;
export declare const PREFERRED_DESIGN_STORAGE_KEY: "preferredDesign";
export declare const PREFERRED_LANGUAGE_STORAGE_KEY: "preferredLanguage";
export declare const PREFERRED_DESIGN_COOKIE: "webs_design";
export declare const PREFERRED_LANGUAGE_COOKIE: "webs_lang";
export declare const PREFERRED_REGION_STORAGE_KEY: "preferredRegion";
export declare const PREFERRED_REGION_COOKIE: "webs_region";
/** Legacy aliases still read so existing nido cookies keep working. */
export declare const PREFERRED_DESIGN_COOKIE_ALIASES: readonly ["webs_design", "nido_design"];
export declare const PREFERRED_LANGUAGE_COOKIE_ALIASES: readonly ["webs_lang", "nido_lang"];
export type StoredDesign = 'noir' | 'light';
export type ThemeModePref = 'dark' | 'light';
export declare function parseStoredDesign(raw: string | null | undefined): ThemeModePref | null;
export declare function serializeStoredDesign(mode: ThemeModePref): StoredDesign;
export declare function pickCookie(getCookie: (name: string) => string | undefined | null, names: readonly string[]): string | null;
export declare function resolveVisitorPrefs(input: {
    langParam?: string | null;
    designParam?: string | null;
    getCookie: (name: string) => string | undefined | null;
    defaultLang?: string;
    availableLangs?: string[];
}): {
    lang: string;
    themeMode: ThemeModePref;
};
