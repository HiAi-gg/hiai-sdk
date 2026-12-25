/** Visitor chrome prefs. UI duplicates the key names (no ui↔sdk dep). */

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
