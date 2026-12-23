import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { checkServiceArea, isValidLatLng } from '@/lib/service-area';

export const dynamic = 'force-dynamic';

/**
 * POST /api/service-area/check
 * Body: { query: string }            → geocodes server-side, then checks the polygon
 *    or { lat: number, lng: number } → checks the polygon directly
 *
 * Security:
 *  - Geocoding happens server-side only; GOOGLE_MAPS_API_KEY (optional) is never sent to the client.
 *  - Strict input validation (zod), length limits, character whitelist.
 *  - Rate limited in middleware.ts (5 req / 60 s per IP via Upstash).
 *  - The response contains no raw HTML; React escapes all rendered text.
 */

const querySchema = z.object({
  query: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(/^[\p{L}\p{N}\s.,#'\-\/]+$/u, 'Invalid characters'),
});

const coordsSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

type GeocodeHit = { lat: number; lng: number; label: string };

const cache = new Map<string, { hit: GeocodeHit | null; ts: number }>();
const CACHE_TTL_MS = 1000 * 60 * 60 * 24;
const CACHE_MAX = 500;

async function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: controller.signal, cache: 'no-store' });
  } finally {
    clearTimeout(timer);
  }
}

async function geocodeGoogle(query: string, key: string): Promise<GeocodeHit | null> {
  const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
  url.searchParams.set('address', query);
  url.searchParams.set('components', 'country:US');
  url.searchParams.set('bounds', '24.3,-87.7|31.1,-79.8'); // bias to Florida
  url.searchParams.set('key', key);
  const res = await fetchWithTimeout(url.toString());
  if (!res.ok) return null;
  const data = (await res.json()) as any;
  const r = data?.results?.[0];
  if (data?.status !== 'OK' || !r?.geometry?.location) return null;
  return { lat: r.geometry.location.lat, lng: r.geometry.location.lng, label: String(r.formatted_address || '') };
}

async function geocodeNominatim(query: string): Promise<GeocodeHit | null> {
  // Usage policy: https://operations.osmfoundation.org/policies/nominatim/ (identify app, low volume, no autocomplete)
  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('q', query);
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('limit', '1');
  url.searchParams.set('countrycodes', 'us');
  url.searchParams.set('viewbox', '-87.7,31.1,-79.8,24.3'); // bias to Florida
  const res = await fetchWithTimeout(url.toString(), {
    headers: {
      'User-Agent': 'BarreraWallpaper-ServiceArea/1.0 (+https://barrerawallpaper.com)',
      'Accept-Language': 'en',
    },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as any[];
  const r = Array.isArray(data) ? data[0] : null;
  if (!r) return null;
  const lat = parseFloat(r.lat);
  const lng = parseFloat(r.lon);
  if (!isValidLatLng(lat, lng)) return null;
  return { lat, lng, label: String(r.display_name || '') };
}

async function geocode(query: string): Promise<GeocodeHit | null> {
  const key = query.toLowerCase();
  const cached = cache.get(key);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return cached.hit;

  const googleKey = process.env.GOOGLE_MAPS_API_KEY;
  const hit = googleKey ? await geocodeGoogle(query, googleKey) : await geocodeNominatim(query);

  if (cache.size >= CACHE_MAX) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, { hit, ts: Date.now() });
  return hit;
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const coords = coordsSchema.safeParse(body);
  if (coords.success) {
    const { lat, lng } = coords.data;
    return NextResponse.json({ success: true, ...checkServiceArea(lat, lng) });
  }

  const parsed = querySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please enter a valid address, city or ZIP code.' }, { status: 400 });
  }

  try {
    const hit = await geocode(parsed.data.query);
    if (!hit) {
      return NextResponse.json({ success: false, error: 'not_found' }, { status: 404 });
    }
    const result = checkServiceArea(hit.lat, hit.lng);
    return NextResponse.json({
      success: true,
      ...result,
      // Rounded to ~100 m: enough to place a marker, avoids echoing precise coordinates
      lat: Math.round(hit.lat * 1000) / 1000,
      lng: Math.round(hit.lng * 1000) / 1000,
      label: hit.label.slice(0, 160),
    });
  } catch (err) {
    console.error('[service-area/check] geocoding error:', (err as Error)?.message);
    return NextResponse.json({ success: false, error: 'geocoder_unavailable' }, { status: 502 });
  }
}
