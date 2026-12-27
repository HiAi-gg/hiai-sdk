/**
 * @hiai-gg/hiai-sdk/geo — Geospatial Contracts & Spherical Math (zero DOM, zero map deps)
 * Pure TypeScript + Zod v4 schemas and WGS-84 spherical geodesic helpers.
 */
import { z } from 'zod';
/** IUGG mean Earth radius (km). Spherical WGS-84 approximation. */
export declare const EARTH_RADIUS_KM = 6371.0088;
export declare const LonLatSchema: z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>;
export type LonLat = z.infer<typeof LonLatSchema>;
export declare const MapProjectionSchema: z.ZodEnum<{
    equalEarth: "equalEarth";
    orthographic: "orthographic";
    mercator: "mercator";
}>;
export type MapProjection = z.infer<typeof MapProjectionSchema>;
export declare const MapMarkerSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    lon: z.ZodNumber;
    lat: z.ZodNumber;
    subtitle: z.ZodOptional<z.ZodString>;
    kind: z.ZodOptional<z.ZodString>;
    color: z.ZodOptional<z.ZodString>;
    badge: z.ZodOptional<z.ZodString>;
    href: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type MapMarker = z.infer<typeof MapMarkerSchema>;
export declare const MapRouteSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    coordinates: z.ZodArray<z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>>;
    color: z.ZodOptional<z.ZodString>;
    dashed: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export type MapRoute = z.infer<typeof MapRouteSchema>;
export declare const MapRegionSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    code: z.ZodOptional<z.ZodString>;
    center: z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>;
    polygons: z.ZodArray<z.ZodArray<z.ZodArray<z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>>>>;
}, z.core.$strip>;
export type MapRegion = z.infer<typeof MapRegionSchema>;
export declare const MapViewportSchema: z.ZodObject<{
    projection: z.ZodEnum<{
        equalEarth: "equalEarth";
        orthographic: "orthographic";
        mercator: "mercator";
    }>;
    center: z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>;
    zoom: z.ZodNumber;
    rotate: z.ZodOptional<z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>>;
}, z.core.$strip>;
export type MapViewport = z.infer<typeof MapViewportSchema>;
export declare const GeodesicMeasureSchema: z.ZodObject<{
    from: z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>;
    to: z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>;
    distanceKm: z.ZodNumber;
    azimuthDeg: z.ZodNumber;
    path: z.ZodArray<z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>>;
    datum: z.ZodString;
}, z.core.$strip>;
export type GeodesicMeasure = z.infer<typeof GeodesicMeasureSchema>;
export declare function geodesicDistanceKm(a: LonLat, b: LonLat): number;
/** Initial geodesic azimuth, degrees clockwise from north (−180…180). */
export declare function geodesicAzimuthDeg(a: LonLat, b: LonLat): number;
/** Spherical interpolation along the shortest great-circle arc. */
export declare function geodesicLine(a: LonLat, b: LonLat, steps?: number): LonLat[];
export declare function geodesicMeasure(a: LonLat, b: LonLat, steps?: number): GeodesicMeasure;
export declare function densifyRoute(coordinates: ReadonlyArray<LonLat>, stepsPerLeg?: number): LonLat[];
export declare function geoCircle(center: LonLat, radiusDeg: number, steps?: number): LonLat[];
export declare function isOnFrontHemisphere(lon: number, lat: number, rotate: [number, number]): boolean;
export declare function formatCoords(lon: number, lat: number, decimals?: number): string;
export declare function boundingBox(points: ReadonlyArray<LonLat>): {
    minLon: number;
    maxLon: number;
    minLat: number;
    maxLat: number;
} | null;
