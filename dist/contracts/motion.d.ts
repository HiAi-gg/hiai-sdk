/** Shared reduced-motion helper. UI duplicates the media query (no ui↔sdk dep). */
export declare const REDUCED_MOTION_MEDIA_QUERY: "(prefers-reduced-motion: reduce)";
export declare const UI_SOUNDS: readonly ["click", "beep-low", "success"];
export type UiSound = (typeof UI_SOUNDS)[number];
/** Radial light/dark wipe. UI duplicates the name and duration (no ui↔sdk dep). */
export declare const COLOR_MODE_TRANSITION_MS: 520;
export declare const COLOR_MODE_TRANSITION_NAME: "webs-color-mode";
export declare function prefersReducedMotion(matchMedia?: ((query: string) => {
    matches: boolean;
}) | undefined): boolean;
