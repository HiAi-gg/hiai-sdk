/**
 * Travel passport / My World contracts.
 * Sites implement `/api/v1/passport/*`. Travel-specific globe rendering stays in the app.
 * Identity is geographic (canonical ids), not free-text city names.
 */

export const PASSPORT_API_PREFIX = '/api/v1/passport' as const;
export const WORLD_COUNTRY_TOTAL = 195 as const;

export const GEO_ENTITY_TYPES = ['country', 'city', 'place'] as const;
export type GeoEntityType = (typeof GEO_ENTITY_TYPES)[number];

export const PLACE_STATUS_VALUES = ['visited', 'want_to_go', 'favourite'] as const;
export type PlaceStatusValue = (typeof PLACE_STATUS_VALUES)[number];

export const VISIT_SOURCES = ['manual', 'booking', 'trip', 'import'] as const;
export type VisitSource = (typeof VISIT_SOURCES)[number];

export const VISIT_VERIFICATIONS = ['self_reported', 'booking_confirmed', 'system_inferred'] as const;
export type VisitVerification = (typeof VISIT_VERIFICATIONS)[number];

export const VISIT_VISIBILITIES = ['private', 'friends', 'public'] as const;
export type VisitVisibility = (typeof VISIT_VISIBILITIES)[number];

export const MAP_LAYERS = ['countries', 'cities', 'places', 'trips'] as const;
export type MapLayer = (typeof MAP_LAYERS)[number];

export const TIMEFRAME_KINDS = ['lifetime', 'this_year', 'last_year', 'year'] as const;
export type TimeframeKind = (typeof TIMEFRAME_KINDS)[number];

export const SHARE_FORMATS = ['map', 'passport', 'stats', 'ranking', 'year_recap'] as const;
export type ShareFormat = (typeof SHARE_FORMATS)[number];

export const SHARE_THEMES = ['coral', 'ink', 'lime', 'night'] as const;
export type ShareTheme = (typeof SHARE_THEMES)[number];

export const POLL_TYPES = ['been_there', 'which_one', 'where_next', 'rate_it', 'map'] as const;
export type PollType = (typeof POLL_TYPES)[number];

export const POLL_VOTES = ['been', 'want_to_go', 'choice', 'rating'] as const;
export type PollVoteKind = (typeof POLL_VOTES)[number];

export const PASSPORT_ANALYTICS_EVENTS = [
  'passport_opened',
  'passport_location_added',
  'passport_location_edited',
  'passport_location_removed',
  'passport_year_changed',
  'city_scored',
  'country_scored',
  'passport_share_started',
  'passport_share_generated',
  'passport_share_opened',
  'poll_created',
  'poll_opened',
  'poll_voted',
  'booking_visit_suggested',
  'booking_visit_confirmed',
] as const;
export type PassportAnalyticsEvent = (typeof PASSPORT_ANALYTICS_EVENTS)[number];

export interface GeoRef {
  id: string;
  entityType: GeoEntityType;
  countryCode: string;
  region?: string;
  cityId?: string;
  placeId?: string;
  normalizedName: string;
  displayName: string;
  lat: number;
  lng: number;
}

export interface VisitSourceRef {
  type: 'booking' | 'trip' | 'import' | 'manual';
  id?: string;
}

export interface Visit {
  id: string;
  userId: string;
  entityType: GeoEntityType;
  entityId: string;
  countryCode: string;
  visitedAt?: string;
  visitedUntil?: string;
  tripId?: string;
  source: VisitSource;
  verification: VisitVerification;
  sourceRef?: VisitSourceRef;
  rating?: number;
  note?: string;
  visibility: VisitVisibility;
  createdAt: string;
  updatedAt: string;
}

export interface UserPlaceStatus {
  id: string;
  userId: string;
  entityType: GeoEntityType;
  entityId: string;
  countryCode: string;
  status: PlaceStatusValue;
  rating?: number;
  dimensions?: Record<string, number>;
  visibility: VisitVisibility;
  createdAt: string;
  updatedAt: string;
}

export interface Trip {
  id: string;
  userId: string;
  title: string;
  startedAt?: string;
  endedAt?: string;
  cover?: string;
  notes?: string;
  countryCodes: string[];
  cityIds: string[];
  placeIds: string[];
  visibility: VisitVisibility;
  createdAt: string;
  updatedAt: string;
}

export interface PassportProfile {
  userId: string;
  username: string;
  displayName: string;
  publicProfile: boolean;
  /** Never live-track. History only. */
  shareExactDates: boolean;
  sharePlaces: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VisitSuggestion {
  id: string;
  userId: string;
  entityType: GeoEntityType;
  entityId: string;
  countryCode: string;
  displayName: string;
  reason: string;
  sourceRef: VisitSourceRef;
  status: 'pending' | 'confirmed' | 'dismissed';
  createdAt: string;
}

export interface PassportTimeframe {
  kind: TimeframeKind;
  year?: number;
}

export interface RankedPlace {
  entityId: string;
  entityType: GeoEntityType;
  name: string;
  countryCode: string;
  rating: number;
  visitCount: number;
}

export interface FunStat {
  id: string;
  label: string;
  value: string;
  entityId?: string;
}

export interface CountryAggregate {
  countryCode: string;
  name: string;
  cityCount: number;
  placeCount: number;
  tripCount: number;
  visitCount: number;
  score?: number;
  cities: RankedPlace[];
}

export interface PassportSummary {
  timeframe: PassportTimeframe;
  countriesVisited: number;
  citiesVisited: number;
  placesVisited: number;
  tripsCount: number;
  worldPercent: number;
  /** Approximate great-circle between trip destinations — not transport distance. */
  approxDistanceKm?: number;
  topRatedCities: RankedPlace[];
  topRatedCountries: RankedPlace[];
  wouldGoAgain: RankedPlace[];
  neverAgain: RankedPlace[];
  repeatCities: RankedPlace[];
  funStats: FunStat[];
  countries: CountryAggregate[];
  newCountryCount?: number;
  mostVisitedCountry?: CountryAggregate;
  favouriteCity?: RankedPlace;
  longestTrip?: { id: string; title: string; days: number };
}

export interface ShareDisclosure {
  countries: boolean;
  cities: boolean;
  places: boolean;
  exactDates: boolean;
}

export interface PassportShare {
  token: string;
  format: ShareFormat;
  theme: ShareTheme;
  timeframe: PassportTimeframe;
  title: string;
  description: string;
  disclosure: ShareDisclosure;
  snapshot: PassportShareProjection;
  immutable: true;
  createdAt: string;
}

/** Public projection — no user id, private trip ids, hidden locations, or exact private dates. */
export interface PassportShareProjection {
  displayName: string;
  timeframeLabel: string;
  countriesVisited: number;
  citiesVisited: number;
  placesVisited: number;
  worldPercent: number;
  countryCodes: string[];
  cityNames?: string[];
  ranking?: RankedPlace[];
  year?: number;
}

export interface TravelPollOption {
  id: string;
  label: string;
  entityId?: string;
  countryCode?: string;
}

export interface TravelPoll {
  token: string;
  type: PollType;
  prompt: string;
  options: TravelPollOption[];
  allowAnonymousVote: boolean;
  createdAt: string;
}

export interface PollResults {
  token: string;
  prompt: string;
  type: PollType;
  total: number;
  options: Array<TravelPollOption & { count: number; percent: number }>;
}

export interface WorldCompare {
  both: string[];
  onlyA: string[];
  onlyB: string[];
  overlapCityCount: number;
}

export interface PassportMapState {
  visitedCountryCodes: string[];
  wantCountryCodes: string[];
  cities: Array<{ id: string; name: string; lat: number; lng: number; countryCode: string; rating?: number; status: PlaceStatusValue }>;
  places: Array<{ id: string; name: string; lat: number; lng: number; cityId?: string; countryCode: string; rating?: number }>;
}

export const NOTE_MAX_LENGTH = 2000;
export const SCORE_MIN = 0;
export const SCORE_MAX = 10;

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(SCORE_MAX, Math.max(SCORE_MIN, Math.round(value * 10) / 10));
}

export function worldPercent(countriesVisited: number, total = WORLD_COUNTRY_TOTAL): number {
  if (total <= 0) return 0;
  return Math.round((Math.max(0, countriesVisited) / total) * 1000) / 10;
}

export function sanitizePassportText(input: string, max = NOTE_MAX_LENGTH): string {
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, max);
}

export function isAffiliateClickVisitSignal(kind: string): boolean {
  return kind === 'affiliate_click' || kind === 'click';
}

export function confirmedVisitSignal(kind: string): boolean {
  return kind === 'booking_confirmed' || kind === 'trip_completed' || kind === 'experience_completed';
}
