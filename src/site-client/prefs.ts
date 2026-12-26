import {
	PREFERRED_DESIGN_COOKIE,
	PREFERRED_DESIGN_STORAGE_KEY,
	PREFERRED_LANGUAGE_COOKIE,
	PREFERRED_LANGUAGE_STORAGE_KEY,
	PREFERRED_REGION_COOKIE,
	PREFERRED_REGION_STORAGE_KEY,
	parseStoredDesign,
	serializeStoredDesign,
	type ThemeModePref,
} from '../contracts/prefs';
import { parseRegionCode, type RegionCode } from '../contracts/catalogue';

const YEAR = 60 * 60 * 24 * 365;

function writeCookie(name: string, value: string): void {
	if (typeof document === 'undefined') return;
	document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${YEAR}; SameSite=Lax`;
}

export function readPreferredMode(): ThemeModePref | null {
	if (typeof localStorage === 'undefined') return null;
	return parseStoredDesign(localStorage.getItem(PREFERRED_DESIGN_STORAGE_KEY));
}

export function writePreferredMode(mode: ThemeModePref): void {
	const value = serializeStoredDesign(mode);
	if (typeof localStorage !== 'undefined') {
		localStorage.setItem(PREFERRED_DESIGN_STORAGE_KEY, value);
	}
	writeCookie(PREFERRED_DESIGN_COOKIE, value);
}

export function readPreferredLang(): string | null {
	if (typeof localStorage === 'undefined') return null;
	const raw = localStorage.getItem(PREFERRED_LANGUAGE_STORAGE_KEY)?.trim().toLowerCase();
	return raw || null;
}

export function writePreferredLang(code: string): void {
	const value = String(code || '').trim().toLowerCase();
	if (!value) return;
	if (typeof localStorage !== 'undefined') {
		localStorage.setItem(PREFERRED_LANGUAGE_STORAGE_KEY, value);
	}
	writeCookie(PREFERRED_LANGUAGE_COOKIE, value);
}

export function readPreferredRegion(fallback: RegionCode = 'EU'): RegionCode {
	if (typeof localStorage === 'undefined') return fallback;
	return parseRegionCode(localStorage.getItem(PREFERRED_REGION_STORAGE_KEY), fallback);
}

export function writePreferredRegion(region: RegionCode): void {
	if (typeof localStorage !== 'undefined') {
		localStorage.setItem(PREFERRED_REGION_STORAGE_KEY, region);
	}
	writeCookie(PREFERRED_REGION_COOKIE, region);
}
