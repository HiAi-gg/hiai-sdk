import { describe, expect, test } from 'bun:test';
import {
	MapMarkerSchema,
	MapRouteSchema,
	MapViewportSchema,
	geodesicDistanceKm,
	geodesicAzimuthDeg,
	geodesicMeasure,
	densifyRoute,
	geoCircle,
	isOnFrontHemisphere,
	formatCoords,
	boundingBox,
	type LonLat,
} from './geo';

const LISBON: LonLat = [-9.14, 38.72];
const NEW_YORK: LonLat = [-74.01, 40.71];

describe('contracts/geo', () => {
	test('validates marker, route, and viewport Zod schemas', () => {
		expect(
			MapMarkerSchema.parse({ id: 'lis', name: 'Lisbon', lon: -9.14, lat: 38.72, badge: 'EU' }),
		).toEqual({ id: 'lis', name: 'Lisbon', lon: -9.14, lat: 38.72, badge: 'EU' });
		expect(() => MapMarkerSchema.parse({ id: 'bad', name: 'Bad', lon: 220, lat: 0 })).toThrow();

		expect(
			MapRouteSchema.parse({ id: 'r1', name: 'Transatlantic', coordinates: [LISBON, NEW_YORK] }).coordinates.length,
		).toBe(2);

		expect(
			MapViewportSchema.parse({ projection: 'orthographic', center: [0, 20], zoom: 1.5 }).projection,
		).toBe('orthographic');
	});

	test('computes accurate WGS-84 spherical distance and azimuth', () => {
		const dist = geodesicDistanceKm(LISBON, NEW_YORK);
		expect(dist).toBeGreaterThan(5390);
		expect(dist).toBeLessThan(5450);

		const az = geodesicAzimuthDeg(LISBON, NEW_YORK);
		expect(az).toBeLessThan(0);
		expect(az).toBeGreaterThan(-100);

		const m = geodesicMeasure(LISBON, NEW_YORK, 16);
		expect(m.path.length).toBe(17);
		expect(m.datum).toContain('WGS-84');
	});

	test('densifies multi-leg routes and builds geoCircle rings', () => {
		const route = densifyRoute([LISBON, [0, 51.5], NEW_YORK], 10);
		expect(route.length).toBe(21);

		const ring = geoCircle(LISBON, 5, 16);
		expect(ring.length).toBe(17);
		expect(ring[0][0]).toBeCloseTo(ring[16][0], 5);
		expect(ring[0][1]).toBeCloseTo(ring[16][1], 5);
	});

	test('handles front hemisphere check, formatting, and bounding box', () => {
		expect(isOnFrontHemisphere(0, 0, [0, 0])).toBe(true);
		expect(isOnFrontHemisphere(180, 0, [0, 0])).toBe(false);
		expect(formatCoords(-9.14, 38.72)).toBe('38.72° N, 9.14° W');
		expect(boundingBox([])).toBeNull();
		expect(boundingBox([LISBON, NEW_YORK])).toEqual({
			minLon: -74.01,
			maxLon: -9.14,
			minLat: 38.72,
			maxLat: 40.71,
		});
	});
});
