/** Canonical 24-language set. UI duplicates codes for `<LanguageSelector>` (no ui↔sdk dep). */

export const DEFAULT_LANGUAGE = 'en' as const;

export const CANONICAL_LANGUAGE_CODES = [
  'en',
  'es',
  'ru',
  'fr',
  'de',
  'pt',
  'it',
  'nl',
  'pl',
  'tr',
  'ar',
  'ur',
  'hi',
  'bn',
  'id',
  'ja',
  'ko',
  'zh',
  'th',
  'sw',
  'vi',
  'uk',
  'cs',
  'ro',
] as const;

export type CanonicalLanguageCode = (typeof CANONICAL_LANGUAGE_CODES)[number];

export const RTL_LANGUAGE_CODES = ['ar', 'he', 'fa', 'ur'] as const;

export const TOP_WORLD_LANGUAGE_CODES = [
  'en',
  'pt',
  'ru',
  'es',
  'fr',
  'zh',
  'hi',
  'ar',
  'bn',
  'id',
] as const;

export type WorldLocaleCode = (typeof TOP_WORLD_LANGUAGE_CODES)[number];

export interface WorldLanguageInfo extends LanguageInfo {
  code: WorldLocaleCode;
  dir: 'ltr' | 'rtl';
}

/** Top 10 world languages (keeping EN, PT, RU primary at the top) matching @hiai-gg/hiai-ui. */
export const TOP_WORLD_LANGUAGES: readonly WorldLanguageInfo[] = [
  { code: 'en', name: 'English', nativeName: 'English', flagCountry: 'gb', dir: 'ltr' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flagCountry: 'pt', dir: 'ltr' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flagCountry: 'ru', dir: 'ltr' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flagCountry: 'es', dir: 'ltr' },
  { code: 'fr', name: 'French', nativeName: 'Français', flagCountry: 'fr', dir: 'ltr' },
  { code: 'zh', name: 'Chinese (Simplified)', nativeName: '中文', flagCountry: 'cn', dir: 'ltr' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flagCountry: 'in', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flagCountry: 'sa', dir: 'rtl' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flagCountry: 'bd', dir: 'ltr' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flagCountry: 'id', dir: 'ltr' },
];

export const LANGUAGE_ALIASES: Readonly<Record<string, string>> = {
  'en-us': 'en',
  'en-gb': 'en',
  'pt-pt': 'pt',
  'pt-br': 'pt',
  'zh-cn': 'zh',
  'zh-tw': 'zh',
};

export interface LanguageInfo {
  code: string;
  name: string;
  nativeName: string;
  /** ISO 3166-1 alpha-2 for round-flag SVGs. `pt` is Portugal, not Brazil. */
  flagCountry: string;
}

export const CANONICAL_LANGUAGES: readonly LanguageInfo[] = [
  { code: 'en', name: 'English', nativeName: 'English', flagCountry: 'gb' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flagCountry: 'es' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flagCountry: 'ru' },
  { code: 'fr', name: 'French', nativeName: 'Français', flagCountry: 'fr' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flagCountry: 'de' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flagCountry: 'pt' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', flagCountry: 'it' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', flagCountry: 'nl' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', flagCountry: 'pl' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flagCountry: 'tr' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flagCountry: 'sa' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', flagCountry: 'pk' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flagCountry: 'in' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flagCountry: 'bd' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flagCountry: 'id' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', flagCountry: 'jp' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', flagCountry: 'kr' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', flagCountry: 'cn' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', flagCountry: 'th' },
  { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', flagCountry: 'ke' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', flagCountry: 'vn' },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', flagCountry: 'ua' },
  { code: 'cs', name: 'Czech', nativeName: 'Čeština', flagCountry: 'cz' },
  { code: 'ro', name: 'Romanian', nativeName: 'Română', flagCountry: 'ro' },
];

const OG_LOCALE: Readonly<Record<string, string>> = {
  en: 'en_US',
  ru: 'ru_RU',
  es: 'es_ES',
  fr: 'fr_FR',
  de: 'de_DE',
  pt: 'pt_PT',
  it: 'it_IT',
  ja: 'ja_JP',
  zh: 'zh_CN',
  ko: 'ko_KR',
  ar: 'ar_SA',
  hi: 'hi_IN',
  tr: 'tr_TR',
  vi: 'vi_VN',
  th: 'th_TH',
  pl: 'pl_PL',
  nl: 'nl_NL',
  bn: 'bn_BD',
  ur: 'ur_PK',
  id: 'id_ID',
  sw: 'sw_KE',
  uk: 'uk_UA',
  cs: 'cs_CZ',
  ro: 'ro_RO',
};

export function normalizeLanguageCode(value?: string | null): string {
  const normalized = String(value || '')
    .trim()
    .toLowerCase()
    .replace(/_/g, '-');
  if (!normalized) return DEFAULT_LANGUAGE;
  return LANGUAGE_ALIASES[normalized] || normalized.split('-')[0] || DEFAULT_LANGUAGE;
}

export function isRtlLanguage(lang: string): boolean {
  const code = normalizeLanguageCode(lang);
  return (RTL_LANGUAGE_CODES as readonly string[]).includes(code);
}

export function getLanguageDir(lang: string): 'ltr' | 'rtl' {
  return isRtlLanguage(lang) ? 'rtl' : 'ltr';
}

export function langToOgLocale(lang: string): string {
  const code = normalizeLanguageCode(lang);
  return OG_LOCALE[code] || `${code}_${code.toUpperCase()}`;
}

export type Translations = Record<string, string>;

/** Copy helper used by community / nido / studio landings. */
export function createT(translations: Translations) {
  return function t(key: string, fallback = ''): string {
    const value = translations[key];
    if (value && value !== key) return value;
    return fallback;
  };
}

export function createSiteLanguageModel(settings?: {
  defaultLanguage?: string;
  availableLanguages?: string[];
}): { defaultLanguage: string; availableLanguages: string[]; isMultilingual: boolean } {
  const defaultLanguage = normalizeLanguageCode(settings?.defaultLanguage || DEFAULT_LANGUAGE);
  const seen = new Set<string>();
  const availableLanguages: string[] = [];
  for (const lang of settings?.availableLanguages || []) {
    const code = normalizeLanguageCode(lang);
    if (!code || seen.has(code)) continue;
    seen.add(code);
    availableLanguages.push(code);
  }
  if (!availableLanguages.length) availableLanguages.push(defaultLanguage);
  if (!availableLanguages.includes(defaultLanguage)) availableLanguages.unshift(defaultLanguage);
  return {
    defaultLanguage,
    availableLanguages,
    isMultilingual: availableLanguages.length > 1,
  };
}
