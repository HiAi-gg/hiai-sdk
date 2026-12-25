import { describe, expect, it } from 'bun:test';
import {
	PREFERRED_DESIGN_STORAGE_KEY,
	PREFERRED_LANGUAGE_COOKIE,
	parseStoredDesign,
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
});
