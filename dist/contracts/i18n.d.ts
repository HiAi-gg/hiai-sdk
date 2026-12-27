/** Canonical 24-language set. UI duplicates codes for `<LanguageSelector>` (no ui↔sdk dep). */
export declare const DEFAULT_LANGUAGE: "en";
export declare const CANONICAL_LANGUAGE_CODES: readonly ["en", "es", "ru", "fr", "de", "pt", "it", "nl", "pl", "tr", "ar", "ur", "hi", "bn", "id", "ja", "ko", "zh", "th", "sw", "vi", "uk", "cs", "ro"];
export type CanonicalLanguageCode = (typeof CANONICAL_LANGUAGE_CODES)[number];
export declare const RTL_LANGUAGE_CODES: readonly ["ar", "he", "fa", "ur"];
export declare const TOP_WORLD_LANGUAGE_CODES: readonly ["en", "pt", "ru", "es", "fr", "zh", "hi", "ar", "bn", "id"];
export type WorldLocaleCode = (typeof TOP_WORLD_LANGUAGE_CODES)[number];
export interface WorldLanguageInfo extends LanguageInfo {
    code: WorldLocaleCode;
    dir: 'ltr' | 'rtl';
}
/** Top 10 world languages (keeping EN, PT, RU primary at the top) matching @hiai-gg/hiai-ui. */
export declare const TOP_WORLD_LANGUAGES: readonly WorldLanguageInfo[];
export declare const LANGUAGE_ALIASES: Readonly<Record<string, string>>;
export interface LanguageInfo {
    code: string;
    name: string;
    nativeName: string;
    /** ISO 3166-1 alpha-2 for round-flag SVGs. `pt` is Portugal, not Brazil. */
    flagCountry: string;
}
export declare const CANONICAL_LANGUAGES: readonly LanguageInfo[];
export declare function normalizeLanguageCode(value?: string | null): string;
export declare function isRtlLanguage(lang: string): boolean;
export declare function getLanguageDir(lang: string): 'ltr' | 'rtl';
export declare function langToOgLocale(lang: string): string;
export type Translations = Record<string, string>;
/** Copy helper used by community / nido / studio landings. */
export declare function createT(translations: Translations): (key: string, fallback?: string) => string;
export declare function createSiteLanguageModel(settings?: {
    defaultLanguage?: string;
    availableLanguages?: string[];
}): {
    defaultLanguage: string;
    availableLanguages: string[];
    isMultilingual: boolean;
};
