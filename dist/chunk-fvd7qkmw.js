// src/contracts/geo.ts
import { z } from "zod";
var EARTH_RADIUS_KM2 = 6371.0088;
var LonLatSchema2 = z.tuple([
  z.number().finite().min(-180).max(180),
  z.number().finite().min(-90).max(90)
]);
var MapProjectionSchema2 = z.enum(["equalEarth", "orthographic", "mercator"]);
var MapMarkerSchema2 = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  lon: z.number().finite().min(-180).max(180),
  lat: z.number().finite().min(-90).max(90),
  subtitle: z.string().optional(),
  kind: z.string().optional(),
  color: z.string().optional(),
  badge: z.string().optional(),
  href: z.string().optional()
});
var MapRouteSchema2 = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  coordinates: z.array(LonLatSchema2).min(2),
  color: z.string().optional(),
  dashed: z.boolean().optional()
});
var MapRegionSchema2 = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  code: z.string().optional(),
  center: LonLatSchema2,
  polygons: z.array(z.array(z.array(LonLatSchema2)))
});
var MapViewportSchema2 = z.object({
  projection: MapProjectionSchema2,
  center: LonLatSchema2,
  zoom: z.number().finite().min(0.5).max(20),
  rotate: z.tuple([z.number().finite(), z.number().finite()]).optional()
});
var GeodesicMeasureSchema2 = z.object({
  from: LonLatSchema2,
  to: LonLatSchema2,
  distanceKm: z.number().finite().nonnegative(),
  azimuthDeg: z.number().finite().min(-180).max(180),
  path: z.array(LonLatSchema2),
  datum: z.string()
});
function toRad(deg) {
  return deg * Math.PI / 180;
}
function toDeg(rad) {
  return rad * 180 / Math.PI;
}
function angularDistanceRad(a, b) {
  const lat1 = toRad(a[1]);
  const lon1 = toRad(a[0]);
  const lat2 = toRad(b[1]);
  const lon2 = toRad(b[0]);
  const s1 = Math.sin((lat2 - lat1) / 2);
  const s2 = Math.sin((lon2 - lon1) / 2);
  const clamped = Math.min(1, Math.max(0, Math.sqrt(s1 * s1 + Math.cos(lat1) * Math.cos(lat2) * s2 * s2)));
  return 2 * Math.asin(clamped);
}
function geodesicDistanceKm2(a, b) {
  return angularDistanceRad(a, b) * EARTH_RADIUS_KM2;
}
function geodesicAzimuthDeg2(a, b) {
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const dLon = toRad(b[0] - a[0]);
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return toDeg(Math.atan2(y, x));
}
function geodesicLine2(a, b, steps = 32) {
  const lat1 = toRad(a[1]);
  const lon1 = toRad(a[0]);
  const lat2 = toRad(b[1]);
  const lon2 = toRad(b[0]);
  const d = angularDistanceRad(a, b);
  if (d < 0.000000001)
    return [a, b];
  const sinD = Math.sin(d);
  const out = [];
  for (let i = 0;i <= steps; i++) {
    const f = i / steps;
    const A = Math.sin((1 - f) * d) / sinD;
    const B = Math.sin(f * d) / sinD;
    const x = A * Math.cos(lat1) * Math.cos(lon1) + B * Math.cos(lat2) * Math.cos(lon2);
    const y = A * Math.cos(lat1) * Math.sin(lon1) + B * Math.cos(lat2) * Math.sin(lon2);
    const z2 = A * Math.sin(lat1) + B * Math.sin(lat2);
    out.push([toDeg(Math.atan2(y, x)), toDeg(Math.atan2(z2, Math.sqrt(x * x + y * y)))]);
  }
  return out;
}
function geodesicMeasure2(a, b, steps = 32) {
  return {
    from: a,
    to: b,
    distanceKm: geodesicDistanceKm2(a, b),
    azimuthDeg: geodesicAzimuthDeg2(a, b),
    path: geodesicLine2(a, b, steps),
    datum: "WGS-84 sphere R=6371.0088 km"
  };
}
function densifyRoute2(coordinates, stepsPerLeg = 24) {
  if (coordinates.length < 2)
    return [...coordinates];
  const pts = [];
  for (let i = 0;i < coordinates.length - 1; i++) {
    const seg = geodesicLine2(coordinates[i], coordinates[i + 1], stepsPerLeg);
    if (i > 0)
      seg.shift();
    pts.push(...seg);
  }
  return pts;
}
function geoCircle2(center, radiusDeg, steps = 32) {
  const [lon, lat] = center;
  const coords = [];
  const cosLat = Math.max(0.2, Math.cos(toRad(lat)));
  for (let i = 0;i <= steps; i++) {
    const angle = i / steps * 2 * Math.PI;
    const dLat = radiusDeg * Math.sin(angle);
    const dLon = radiusDeg * Math.cos(angle) / cosLat;
    coords.push([
      lon + dLon,
      Math.max(-88, Math.min(88, lat + dLat))
    ]);
  }
  return coords;
}
function isOnFrontHemisphere2(lon, lat, rotate) {
  const lambda0 = toRad(-rotate[0]);
  const phi0 = toRad(-rotate[1]);
  const lambda = toRad(lon);
  const phi = toRad(lat);
  const cosc = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(lambda - lambda0);
  return cosc > 0;
}
function formatCoords2(lon, lat, decimals = 2) {
  const latStr = `${Math.abs(lat).toFixed(decimals)}° ${lat >= 0 ? "N" : "S"}`;
  const lonStr = `${Math.abs(lon).toFixed(decimals)}° ${lon >= 0 ? "E" : "W"}`;
  return `${latStr}, ${lonStr}`;
}
function boundingBox2(points) {
  if (points.length === 0)
    return null;
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (const [lon, lat] of points) {
    if (lon < minLon)
      minLon = lon;
    if (lon > maxLon)
      maxLon = lon;
    if (lat < minLat)
      minLat = lat;
    if (lat > maxLat)
      maxLat = lat;
  }
  return { minLon, maxLon, minLat, maxLat };
}

export { EARTH_RADIUS_KM2, LonLatSchema2, MapProjectionSchema2, MapMarkerSchema2, MapRouteSchema2, MapRegionSchema2, MapViewportSchema2, GeodesicMeasureSchema2, geodesicDistanceKm2, geodesicAzimuthDeg2, geodesicLine2, geodesicMeasure2, densifyRoute2, geoCircle2, isOnFrontHemisphere2, formatCoords2, boundingBox2 };

//# debugId=4761CD8B81AA556464756E2164756E21
//# sourceMappingURL=chunk-fvd7qkmw.js.map
