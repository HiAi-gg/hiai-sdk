import { describe, expect, it } from 'bun:test';
import {
	COLOR_MODE_TRANSITION_MS,
	COLOR_MODE_TRANSITION_NAME,
	REDUCED_MOTION_MEDIA_QUERY,
	UI_SOUNDS,
	prefersReducedMotion,
} from './motion';

describe('motion contract', () => {
	it('exports reduced-motion and color-mode wipe tokens', () => {
		expect(REDUCED_MOTION_MEDIA_QUERY).toBe('(prefers-reduced-motion: reduce)');
		expect(COLOR_MODE_TRANSITION_MS).toBe(520);
		expect(COLOR_MODE_TRANSITION_NAME).toBe('webs-color-mode');
		expect(UI_SOUNDS).toEqual(['click', 'beep-low', 'success']);
		expect(prefersReducedMotion(() => ({ matches: true }))).toBe(true);
		expect(prefersReducedMotion(() => ({ matches: false }))).toBe(false);
	});
});
