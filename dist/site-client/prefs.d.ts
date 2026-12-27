import { type ThemeModePref } from '../contracts/prefs';
import { type RegionCode } from '../contracts/catalogue';
export declare function readPreferredMode(): ThemeModePref | null;
export declare function writePreferredMode(mode: ThemeModePref): void;
export declare function readPreferredLang(): string | null;
export declare function writePreferredLang(code: string): void;
export declare function readPreferredRegion(fallback?: RegionCode): RegionCode;
export declare function writePreferredRegion(region: RegionCode): void;
