/** Visitor chrome prefs. UI duplicates the key names (no ui↔sdk dep). */
import { z } from 'zod';

export const HIAI_THEME_STORAGE_KEY = 'hiai-theme' as const;
export const HIAI_LANGUAGE_STORAGE_KEY = 'hiai-language' as const;

export const THEME_MODES = ['light', 'dark', 'system'] as const;
export const THEME_STYLES = [
	'hiai',
	'glass',
	'material',
	'minimal',
	'brutal',
	'editorial',
	'cyber',
	'pop',
	'chamfer',
	'clay',
	'wire',
] as const;
export const THEME_DENSITIES = ['default', 'pop', 'broadcast'] as const;
export const LAYOUT_WIDTHS = ['compact', 'standard', 'wide'] as const;
export const CORNER_RADII = ['sharp', 'balanced', 'rounded', 'pill'] as const;
export const MOTION_LEVELS = ['full', 'reduced', 'none'] as const;
export const COMPONENT_VARIANT_IDS = ['v1', 'v2'] as const;
export const SCROLLBAR_STYLES = ['default', 'thin', 'bold', 'accent', 'hidden'] as const;
export const FONT_PRESET_IDS = [
	'hiai',
	'modern',
	'jakarta',
	'tech',
	'broadcast',
	'editorial',
	'storybook',
	'travel',
	'friendly',
	'atlas',
	'poster',
	'luxury',
	'comic',
] as const;
export const EMOJI_PACK_IDS = [
	'native',
	'sensa',
	'emojitwo',
	'lark',
	'dotto',
	'fun-emoji',
	'iconic-drills',
	'beedii',
] as const;
export const FLOATING_DOCK_POSITIONS = ['bottom-right', 'bottom-left'] as const;

const ThemePreferencesRawSchema = z.object({
	mode: z.enum(THEME_MODES),
	style: z.enum(THEME_STYLES),
	palette: z.string().min(1),
	font: z.enum(FONT_PRESET_IDS),
	density: z.enum(THEME_DENSITIES),
	emojiSet: z.enum(EMOJI_PACK_IDS),
	scrollbar: z.enum(SCROLLBAR_STYLES).optional(),
	width: z.enum(LAYOUT_WIDTHS).optional(),
	radius: z.enum(CORNER_RADII).optional(),
	motion: z.enum(MOTION_LEVELS).optional(),
	componentVariant: z.enum(COMPONENT_VARIANT_IDS).optional(),
});

export const ThemePreferencesSchema = ThemePreferencesRawSchema.extend({
	mode: z.enum(THEME_MODES).default('system'),
	style: z.enum(THEME_STYLES).default('hiai'),
	palette: z.string().min(1).default('mint-canon'),
	font: z.enum(FONT_PRESET_IDS).default('hiai'),
	density: z.enum(THEME_DENSITIES).default('default'),
	emojiSet: z.enum(EMOJI_PACK_IDS).default('sensa'),
	scrollbar: z.enum(SCROLLBAR_STYLES).default('default'),
	width: z.enum(LAYOUT_WIDTHS).default('standard'),
	radius: z.enum(CORNER_RADII).default('balanced'),
	motion: z.enum(MOTION_LEVELS).default('full'),
	componentVariant: z.enum(COMPONENT_VARIANT_IDS).default('v1'),
});

export type ThemePreferences = z.infer<typeof ThemePreferencesSchema>;
export type LayoutWidth = (typeof LAYOUT_WIDTHS)[number];
export type CornerRadius = (typeof CORNER_RADII)[number];
export type MotionLevel = (typeof MOTION_LEVELS)[number];
export type ComponentVariantId = (typeof COMPONENT_VARIANT_IDS)[number];

/** Brand-level theme defaults defined by the site owner in Studio. */
export const BrandThemeDefaultsSchema = z.object({
	mode: z.enum(THEME_MODES).default('light'),
	style: z.enum(THEME_STYLES).default('hiai'),
	palette: z.string().min(1).default('mint-canon'),
	font: z.enum(FONT_PRESET_IDS).default('hiai'),
	density: z.enum(THEME_DENSITIES).default('default'),
	emojiSet: z.enum(EMOJI_PACK_IDS).default('native'),
	scrollbar: z.enum(SCROLLBAR_STYLES).default('default'),
	width: z.enum(LAYOUT_WIDTHS).default('standard'),
	radius: z.enum(CORNER_RADII).default('balanced'),
	motion: z.enum(MOTION_LEVELS).default('full'),
	componentVariant: z.enum(COMPONENT_VARIANT_IDS).default('v1'),
});
export type BrandThemeDefaults = z.infer<typeof BrandThemeDefaultsSchema>;

/** Visitor-overridable preferences (cannot override brand identity layout/variant). */
export const VisitorThemePrefsSchema = z.object({
	mode: z.enum(THEME_MODES).optional(),
	motion: z.enum(MOTION_LEVELS).optional(),
	scrollbar: z.enum(SCROLLBAR_STYLES).optional(),
});
export type VisitorThemePrefs = z.infer<typeof VisitorThemePrefsSchema>;

export function mergeBrandAndVisitorPrefs(
	brand: BrandThemeDefaults,
	visitor: VisitorThemePrefs = {},
): ThemePreferences {
	return {
		...brand,
		mode: visitor.mode ?? brand.mode,
		motion: visitor.motion ?? brand.motion,
		scrollbar: visitor.scrollbar ?? brand.scrollbar,
	};
}

/**
 * Reads unknown legacy theme preferences without throwing.
 * Unrecognized legacy values fall back safely and emit warnings.
 */
export function parseLegacyThemePrefsSafe(raw: unknown): {
	prefs: Partial<ThemePreferences>;
	warnings: string[];
} {
	if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
		return { prefs: {}, warnings: [] };
	}
	const src = raw as Record<string, unknown>;
	const prefs: Partial<ThemePreferences> = {};
	const warnings: string[] = [];

	const pickEnum = <T extends readonly string[]>(
		key: keyof ThemePreferences,
		allowed: T,
	) => {
		const v = src[key as string];
		if (v === undefined) return;
		if (typeof v === 'string' && allowed.includes(v)) {
			(prefs as Record<string, unknown>)[key as string] = v;
		} else {
			warnings.push(`Ignored unknown legacy value for "${String(key)}": ${String(v)}`);
		}
	};

	pickEnum('mode', THEME_MODES);
	pickEnum('style', THEME_STYLES);
	if (typeof src.palette === 'string' && src.palette.trim().length > 0) {
		prefs.palette = src.palette.trim();
	} else if (src.palette !== undefined) {
		warnings.push(`Ignored invalid legacy palette: ${String(src.palette)}`);
	}
	pickEnum('font', FONT_PRESET_IDS);
	pickEnum('density', THEME_DENSITIES);
	pickEnum('emojiSet', EMOJI_PACK_IDS);
	pickEnum('scrollbar', SCROLLBAR_STYLES);
	pickEnum('width', LAYOUT_WIDTHS);
	pickEnum('radius', CORNER_RADII);
	pickEnum('motion', MOTION_LEVELS);
	pickEnum('componentVariant', COMPONENT_VARIANT_IDS);

	return { prefs, warnings };
}

/**
 * Strictly validates a theme configuration for publishing a new site revision.
 * Rejects incompatible values with exact field paths.
 */
export function validatePublishThemeConfig(raw: unknown):
	| { ok: true; data: ThemePreferences }
	| { ok: false; issues: Array<{ path: string; message: string }> } {
	const parsed = ThemePreferencesRawSchema.safeParse(raw);
	if (!parsed.success) {
		return {
			ok: false,
			issues: parsed.error.issues.map((i) => ({
				path: i.path.join('.'),
				message: i.message,
			})),
		};
	}
	return { ok: true, data: ThemePreferencesSchema.parse(parsed.data) };
}
export type FloatingDockPosition = (typeof FLOATING_DOCK_POSITIONS)[number];

export function parseThemePreferencesCookie(
	cookieHeader: string | null | undefined,
	key: string = HIAI_THEME_STORAGE_KEY,
): Partial<ThemePreferences> {
	if (!cookieHeader) return {};
	const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]+)`));
	if (!match?.[1]) return {};
	try {
		const raw = JSON.parse(decodeURIComponent(match[1])) as unknown;
		const parsed = ThemePreferencesRawSchema.partial().safeParse(raw);
		return parsed.success ? parsed.data : {};
	} catch {
		return {};
	}
}

export const PREFERRED_DESIGN_STORAGE_KEY = 'preferredDesign' as const;
export const PREFERRED_LANGUAGE_STORAGE_KEY = 'preferredLanguage' as const;
export const PREFERRED_DESIGN_COOKIE = 'webs_design' as const;
export const PREFERRED_LANGUAGE_COOKIE = 'webs_lang' as const;
export const PREFERRED_REGION_STORAGE_KEY = 'preferredRegion' as const;
export const PREFERRED_REGION_COOKIE = 'webs_region' as const;

/** Legacy aliases still read so existing nido cookies keep working. */
export const PREFERRED_DESIGN_COOKIE_ALIASES = ['webs_design', 'nido_design'] as const;
export const PREFERRED_LANGUAGE_COOKIE_ALIASES = ['webs_lang', 'nido_lang'] as const;

export type StoredDesign = 'noir' | 'light';
export type ThemeModePref = 'dark' | 'light';

export function parseStoredDesign(raw: string | null | undefined): ThemeModePref | null {
	if (raw == null) return null;
	const value = String(raw).trim().toLowerCase();
	if (value === 'noir' || value === 'dark') return 'dark';
	if (value === 'light' || value === '') return 'light';
	return null;
}

export function serializeStoredDesign(mode: ThemeModePref): StoredDesign {
	return mode === 'dark' ? 'noir' : 'light';
}

export function pickCookie(
	getCookie: (name: string) => string | undefined | null,
	names: readonly string[],
): string | null {
	for (const name of names) {
		const value = getCookie(name);
		if (value) return value;
	}
	return null;
}

export function resolveVisitorPrefs(input: {
	langParam?: string | null;
	designParam?: string | null;
	getCookie: (name: string) => string | undefined | null;
	defaultLang?: string;
	availableLangs?: string[];
}): { lang: string; themeMode: ThemeModePref } {
	const fallbackLang = String(input.defaultLang || 'en').trim().toLowerCase() || 'en';
	const rawLang = String(
		input.langParam || pickCookie(input.getCookie, PREFERRED_LANGUAGE_COOKIE_ALIASES) || fallbackLang,
	)
		.trim()
		.toLowerCase();
	const available = (input.availableLangs || []).map((code) => code.trim().toLowerCase()).filter(Boolean);
	const lang = !rawLang ? fallbackLang : available.length && !available.includes(rawLang) ? fallbackLang : rawLang;

	const themeMode =
		parseStoredDesign(input.designParam) ||
		parseStoredDesign(pickCookie(input.getCookie, PREFERRED_DESIGN_COOKIE_ALIASES)) ||
		'light';

	return { lang, themeMode };
}
