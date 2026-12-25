/** Shared reduced-motion helper. UI duplicates the media query (no ui↔sdk dep). */

export const REDUCED_MOTION_MEDIA_QUERY = '(prefers-reduced-motion: reduce)' as const;

export const UI_SOUNDS = ['click', 'beep-low', 'success'] as const;
export type UiSound = (typeof UI_SOUNDS)[number];

/** Radial light/dark wipe. UI duplicates the name and duration (no ui↔sdk dep). */
export const COLOR_MODE_TRANSITION_MS = 520 as const;
export const COLOR_MODE_TRANSITION_NAME = 'webs-color-mode' as const;

export function prefersReducedMotion(
	matchMedia: ((query: string) => { matches: boolean }) | undefined = globalThis.matchMedia
): boolean {
	if (typeof matchMedia !== 'function') return false;
	return matchMedia(REDUCED_MOTION_MEDIA_QUERY).matches;
}
