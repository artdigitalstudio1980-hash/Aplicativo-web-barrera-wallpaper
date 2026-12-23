/**
 * Barrera Wallpaper — verified service area data (single source of truth).
 *
 * Used by:
 *  - scripts/generate-service-area-kml.ts  → public/service-area.kml
 *  - components/service-area/*             → interactive map + checker
 *  - app/api/service-area/check            → server-side address check
 *  - components/schemas/*                  → LocalBusiness / Service JSON-LD
 *
 * Rules: only add locations that the business has confirmed. Do NOT add
 * cities or boundaries based on assumptions.
 */
import boundary from '@/data/service-area-boundary.json';

export type LngLat = [number, number]; // [longitude, latitude] (GeoJSON / KML order)

export const BUSINESS_LOCATION = {
  name: 'Barrera Wallpaper',
  streetAddress: '3660 NE 166th St Apt 203',
  locality: 'North Miami Beach',
  region: 'FL',
  postalCode: '33160',
  country: 'US',
  phone: '+1-954-544-1740',
  phoneDisplay: '+1 (954) 544-1740',
  whatsapp: '19545441740',
  email: 'infobarrerawallpaper@gmail.com',
  // Geocoded from the published address (OpenStreetMap / Nominatim, building-level match, 2026-12-22)
  lat: 25.93242,
  lng: -80.13516,
} as const;

export const BUSINESS_FULL_ADDRESS = `${BUSINESS_LOCATION.streetAddress}, ${BUSINESS_LOCATION.locality}, ${BUSINESS_LOCATION.region} ${BUSINESS_LOCATION.postalCode}`;

/** Primary service region: Greater Miami Area = Miami-Dade County (official administrative boundary). */
export const PRIMARY_SERVICE_REGION = {
  id: boundary.id,
  name: boundary.name,
  label: 'Greater Miami Area (Miami-Dade County)',
  source: boundary.source,
  coordinates: boundary.coordinates as LngLat[],
};

export type ServiceLocation = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  /** true when the location lies inside the primary service region polygon */
  inPrimaryRegion: boolean;
  note: string;
};

/**
 * Service locations explicitly listed by the business on barrerawallpaper.com
 * (contact page: "serving Sunny Isles, Palm Beach, and the Greater Miami Area").
 * Coordinates: OpenStreetMap / Nominatim place centroids (2026-12-22).
 */
export const SERVICE_LOCATIONS: ServiceLocation[] = [
  { id: 'miami', name: 'Miami, FL', lat: 25.77416, lng: -80.1936, inPrimaryRegion: true, note: 'Greater Miami Area' },
  { id: 'north-miami-beach', name: 'North Miami Beach, FL', lat: 25.93315, lng: -80.16255, inPrimaryRegion: true, note: 'Home base' },
  { id: 'sunny-isles-beach', name: 'Sunny Isles Beach, FL', lat: 25.94269, lng: -80.12185, inPrimaryRegion: true, note: 'Listed service location' },
  { id: 'palm-beach', name: 'Palm Beach, FL', lat: 26.70562, lng: -80.03615, inPrimaryRegion: false, note: 'Listed service location — contact us to confirm availability for your address' },
];

/** Ray-casting point-in-polygon. Ring uses [lng, lat]. */
export function pointInRing(lat: number, lng: number, ring: LngLat[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersect = yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** Radius (km) around an additional listed location considered "near" it. Informational only. */
const NEAR_LOCATION_KM = 8;

export type ServiceAreaStatus = 'inside' | 'near-listed-location' | 'outside';

export type ServiceAreaResult = {
  status: ServiceAreaStatus;
  nearestLocation?: string;
  distanceFromBaseKm: number;
};

export function checkServiceArea(lat: number, lng: number): ServiceAreaResult {
  const distanceFromBaseKm = Math.round(distanceKm(lat, lng, BUSINESS_LOCATION.lat, BUSINESS_LOCATION.lng) * 10) / 10;

  if (pointInRing(lat, lng, PRIMARY_SERVICE_REGION.coordinates)) {
    return { status: 'inside', distanceFromBaseKm };
  }

  const nearby = SERVICE_LOCATIONS.filter((l) => !l.inPrimaryRegion)
    .map((l) => ({ l, d: distanceKm(lat, lng, l.lat, l.lng) }))
    .filter(({ d }) => d <= NEAR_LOCATION_KM)
    .sort((a, b) => a.d - b.d)[0];

  if (nearby) {
    return { status: 'near-listed-location', nearestLocation: nearby.l.name, distanceFromBaseKm };
  }

  return { status: 'outside', distanceFromBaseKm };
}

export function isValidLatLng(lat: unknown, lng: unknown): lat is number {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export const WHATSAPP_ESTIMATE_URL = `https://wa.me/${BUSINESS_LOCATION.whatsapp}?text=${encodeURIComponent(
  "Hello Oscar! I'd like a free estimate for wallpaper installation. My property is located in: "
)}`;

export const GOOGLE_MAPS_BUSINESS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `Barrera Wallpaper, ${BUSINESS_FULL_ADDRESS}`
)}`;
