/**
 * @hiai-gg/hiai-sdk/geo — Geospatial Contracts & Spherical Math (zero DOM, zero map deps)
 * Pure TypeScript + Zod v4 schemas and WGS-84 spherical geodesic helpers.
 */
import { z } from 'zod';

/** IUGG mean Earth radius (km). Spherical WGS-84 approximation. */
export const EARTH_RADIUS_KM = 6371.0088;

export const LonLatSchema = z.tuple([
	z.number().finite().min(-180).max(180),
	z.number().finite().min(-90).max(90),
]);
export type LonLat = z.infer<typeof LonLatSchema>;

export const MapProjectionSchema = z.enum(['equalEarth', 'orthographic', 'mercator']);
export type MapProjection = z.infer<typeof MapProjectionSchema>;

export const MapMarkerSchema = z.object({
	id: z.string().min(1),
	name: z.string().min(1),
	lon: z.number().finite().min(-180).max(180),
	lat: z.number().finite().min(-90).max(90),
	subtitle: z.string().optional(),
	kind: z.string().optional(),
	color: z.string().optional(),
	badge: z.string().optional(),
	href: z.string().optional(),
});
export type MapMarker = z.infer<typeof MapMarkerSchema>;

export const MapRouteSchema = z.object({
	id: z.string().min(1),
	name: z.string().min(1),
	coordinates: z.array(LonLatSchema).min(2),
	color: z.string().optional(),
	dashed: z.boolean().optional(),
});
export type MapRoute = z.infer<typeof MapRouteSchema>;

export const MapRegionSchema = z.object({
	id: z.string().min(1),
	name: z.string().min(1),
	code: z.string().optional(),
	center: LonLatSchema,
	polygons: z.array(z.array(z.array(LonLatSchema))),
});
export type MapRegion = z.infer<typeof MapRegionSchema>;

export const MapViewportSchema = z.object({
	projection: MapProjectionSchema,
	center: LonLatSchema,
	zoom: z.number().finite().min(0.5).max(20),
	rotate: z.tuple([z.number().finite(), z.number().finite()]).optional(),
});
export type MapViewport = z.infer<typeof MapViewportSchema>;

export const GeodesicMeasureSchema = z.object({
	from: LonLatSchema,
	to: LonLatSchema,
	distanceKm: z.number().finite().nonnegative(),
	azimuthDeg: z.number().finite().min(-180).max(180),
	path: z.array(LonLatSchema),
	datum: z.string(),
});
export type GeodesicMeasure = z.infer<typeof GeodesicMeasureSchema>;

function toRad(deg: number): number {
	return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
	return (rad * 180) / Math.PI;
}

function angularDistanceRad(a: LonLat, b: LonLat): number {
	const lat1 = toRad(a[1]);
	const lon1 = toRad(a[0]);
	const lat2 = toRad(b[1]);
	const lon2 = toRad(b[0]);
	const s1 = Math.sin((lat2 - lat1) / 2);
	const s2 = Math.sin((lon2 - lon1) / 2);
	const clamped = Math.min(1, Math.max(0, Math.sqrt(s1 * s1 + Math.cos(lat1) * Math.cos(lat2) * s2 * s2)));
	return 2 * Math.asin(clamped);
}

export function geodesicDistanceKm(a: LonLat, b: LonLat): number {
	return angularDistanceRad(a, b) * EARTH_RADIUS_KM;
}

/** Initial geodesic azimuth, degrees clockwise from north (−180…180). */
export function geodesicAzimuthDeg(a: LonLat, b: LonLat): number {
	const lat1 = toRad(a[1]);
	const lat2 = toRad(b[1]);
	const dLon = toRad(b[0] - a[0]);
	const y = Math.sin(dLon) * Math.cos(lat2);
	const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
	return toDeg(Math.atan2(y, x));
}

/** Spherical interpolation along the shortest great-circle arc. */
export function geodesicLine(a: LonLat, b: LonLat, steps = 32): LonLat[] {
	const lat1 = toRad(a[1]);
	const lon1 = toRad(a[0]);
	const lat2 = toRad(b[1]);
	const lon2 = toRad(b[0]);
	const d = angularDistanceRad(a, b);
	if (d < 1e-9) return [a, b];
	const sinD = Math.sin(d);
	const out: LonLat[] = [];
	for (let i = 0; i <= steps; i++) {
		const f = i / steps;
		const A = Math.sin((1 - f) * d) / sinD;
		const B = Math.sin(f * d) / sinD;
		const x = A * Math.cos(lat1) * Math.cos(lon1) + B * Math.cos(lat2) * Math.cos(lon2);
		const y = A * Math.cos(lat1) * Math.sin(lon1) + B * Math.cos(lat2) * Math.sin(lon2);
		const z = A * Math.sin(lat1) + B * Math.sin(lat2);
		out.push([toDeg(Math.atan2(y, x)), toDeg(Math.atan2(z, Math.sqrt(x * x + y * y)))]);
	}
	return out;
}

export function geodesicMeasure(a: LonLat, b: LonLat, steps = 32): GeodesicMeasure {
	return {
		from: a,
		to: b,
		distanceKm: geodesicDistanceKm(a, b),
		azimuthDeg: geodesicAzimuthDeg(a, b),
		path: geodesicLine(a, b, steps),
		datum: 'WGS-84 sphere R=6371.0088 km',
	};
}

export function densifyRoute(coordinates: ReadonlyArray<LonLat>, stepsPerLeg = 24): LonLat[] {
	if (coordinates.length < 2) return [...coordinates];
	const pts: LonLat[] = [];
	for (let i = 0; i < coordinates.length - 1; i++) {
		const seg = geodesicLine(coordinates[i], coordinates[i + 1], stepsPerLeg);
		if (i > 0) seg.shift();
		pts.push(...seg);
	}
	return pts;
}

export function geoCircle(center: LonLat, radiusDeg: number, steps = 32): LonLat[] {
	const [lon, lat] = center;
	const coords: LonLat[] = [];
	const cosLat = Math.max(0.2, Math.cos(toRad(lat)));
	for (let i = 0; i <= steps; i++) {
		const angle = (i / steps) * 2 * Math.PI;
		const dLat = radiusDeg * Math.sin(angle);
		const dLon = (radiusDeg * Math.cos(angle)) / cosLat;
		coords.push([
			lon + dLon,
			Math.max(-88, Math.min(88, lat + dLat)),
		]);
	}
	return coords;
}

export function isOnFrontHemisphere(lon: number, lat: number, rotate: [number, number]): boolean {
	const lambda0 = toRad(-rotate[0]);
	const phi0 = toRad(-rotate[1]);
	const lambda = toRad(lon);
	const phi = toRad(lat);
	const cosc = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(lambda - lambda0);
	return cosc > 0;
}

export function formatCoords(lon: number, lat: number, decimals = 2): string {
	const latStr = `${Math.abs(lat).toFixed(decimals)}° ${lat >= 0 ? 'N' : 'S'}`;
	const lonStr = `${Math.abs(lon).toFixed(decimals)}° ${lon >= 0 ? 'E' : 'W'}`;
	return `${latStr}, ${lonStr}`;
}

export function boundingBox(
	points: ReadonlyArray<LonLat>,
): { minLon: number; maxLon: number; minLat: number; maxLat: number } | null {
	if (points.length === 0) return null;
	let minLon = Infinity;
	let maxLon = -Infinity;
	let minLat = Infinity;
	let maxLat = -Infinity;
	for (const [lon, lat] of points) {
		if (lon < minLon) minLon = lon;
		if (lon > maxLon) maxLon = lon;
		if (lat < minLat) minLat = lat;
		if (lat > maxLat) maxLat = lat;
	}
	return { minLon, maxLon, minLat, maxLat };
}
