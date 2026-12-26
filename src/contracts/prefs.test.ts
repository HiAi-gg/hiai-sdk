import { describe, expect, it } from 'bun:test';
import {
	EMOJI_PACK_IDS,
	FLOATING_DOCK_POSITIONS,
	FONT_PRESET_IDS,
	HIAI_LANGUAGE_STORAGE_KEY,
	HIAI_THEME_STORAGE_KEY,
	PREFERRED_DESIGN_STORAGE_KEY,
	PREFERRED_LANGUAGE_COOKIE,
	SCROLLBAR_STYLES,
	THEME_STYLES,
	ThemePreferencesSchema,
	parseStoredDesign,
	parseThemePreferencesCookie,
	resolveVisitorPrefs,
	serializeStoredDesign,
} from './prefs';
import { COLOR_MODE_TRANSITION_MS, COLOR_MODE_TRANSITION_NAME } from './motion';

describe('visitor prefs contract', () => {
	it('keeps the established storage key', () => {
		expect(PREFERRED_DESIGN_STORAGE_KEY).toBe('preferredDesign');
		expect(PREFERRED_LANGUAGE_COOKIE).toBe('webs_lang');
		expect(COLOR_MODE_TRANSITION_MS).toBe(520);
		expect(COLOR_MODE_TRANSITION_NAME).toBe('webs-color-mode');
	});

	it('parses noir/dark and light design values', () => {
		expect(parseStoredDesign('noir')).toBe('dark');
		expect(parseStoredDesign('dark')).toBe('dark');
		expect(parseStoredDesign('light')).toBe('light');
		expect(parseStoredDesign('')).toBe('light');
		expect(parseStoredDesign(null)).toBeNull();
		expect(parseStoredDesign(undefined)).toBeNull();
		expect(serializeStoredDesign('dark')).toBe('noir');
	});

	it('prefers URL params, then cookies including nido aliases', () => {
		const cookies: Record<string, string> = { nido_lang: 'ru', nido_design: 'noir' };
		const fromCookie = resolveVisitorPrefs({
			getCookie: (name) => cookies[name],
			defaultLang: 'en',
			availableLangs: ['en', 'ru'],
		});
		expect(fromCookie).toEqual({ lang: 'ru', themeMode: 'dark' });

		const fromUrl = resolveVisitorPrefs({
			langParam: 'de',
			designParam: 'light',
			getCookie: (name) => cookies[name],
			defaultLang: 'en',
			availableLangs: ['en', 'ru', 'de'],
		});
		expect(fromUrl).toEqual({ lang: 'de', themeMode: 'light' });
	});

	it('falls back to default language when the code is not allowed', () => {
		const resolved = resolveVisitorPrefs({
			langParam: 'xx',
			getCookie: () => null,
			defaultLang: 'en',
			availableLangs: ['en', 'ru'],
		});
		expect(resolved.lang).toBe('en');
	});

	it('validates unified HiAi v1 4-axis theme preferences and cookie parsing', () => {
		expect(HIAI_THEME_STORAGE_KEY).toBe('hiai-theme');
		expect(HIAI_LANGUAGE_STORAGE_KEY).toBe('hiai-language');
		expect(THEME_STYLES).toEqual([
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
		]);
		expect(SCROLLBAR_STYLES).toEqual(['default', 'thin', 'bold', 'accent', 'hidden']);
		expect(FONT_PRESET_IDS).toHaveLength(13);
		expect(EMOJI_PACK_IDS).toEqual(['native', 'sensa', 'emojitwo', 'lark', 'dotto', 'fun-emoji', 'iconic-drills', 'beedii']);
		expect(EMOJI_PACK_IDS).toHaveLength(8);
		expect(FLOATING_DOCK_POSITIONS).toEqual(['bottom-right', 'bottom-left']);

		const parsed = ThemePreferencesSchema.parse({ mode: 'dark', style: 'glass', palette: 'mint-canon', emojiSet: 'lark' });
		expect(parsed).toEqual({
			mode: 'dark',
			style: 'glass',
			palette: 'mint-canon',
			font: 'hiai',
			density: 'default',
			emojiSet: 'lark',
			scrollbar: 'default',
			width: 'standard',
			radius: 'balanced',
			motion: 'full',
			componentVariant: 'v1',
		});

		const encoded = encodeURIComponent(JSON.stringify({ mode: 'light', style: 'editorial', emojiSet: 'sensa' }));
		expect(parseThemePreferencesCookie(`foo=1; hiai-theme=${encoded}`)).toEqual({
			mode: 'light',
			style: 'editorial',
			emojiSet: 'sensa',
		});
		expect(parseThemePreferencesCookie('hiai-theme=%invalid%')).toEqual({});
	});
});
