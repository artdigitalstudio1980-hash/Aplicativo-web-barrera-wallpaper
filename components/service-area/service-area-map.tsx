'use client';

import { useEffect, useRef } from 'react';
import type { Map as LeafletMap, CircleMarker } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { BUSINESS_LOCATION, PRIMARY_SERVICE_REGION, SERVICE_LOCATIONS } from '@/lib/service-area';

type Props = {
  /** Point to highlight (result of a check). */
  point?: { lat: number; lng: number; inside: boolean } | null;
  /** Called when the visitor clicks/taps the map. */
  onPick?: (lat: number, lng: number) => void;
  ariaLabel: string;
};

/**
 * Leaflet + OpenStreetMap map. No API key required, no third-party JS beyond Leaflet (bundled).
 * Only static, developer-controlled strings are passed to Leaflet tooltips (no user input → no XSS surface).
 */
export default function ServiceAreaMap({ point, onPick, ariaLabel }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const pointRef = useRef<CircleMarker | null>(null);
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;
  const latestPointRef = useRef(point);
  latestPointRef.current = point;

  const applyPoint = async (p: Props['point']) => {
    const map = mapRef.current;
    if (!map) return;
    const L = (await import('leaflet')).default;
    pointRef.current?.remove();
    pointRef.current = null;
    if (!p) return;
    pointRef.current = L.circleMarker([p.lat, p.lng], {
      radius: 9,
      color: '#ffffff',
      weight: 3,
      fillColor: p.inside ? '#15803d' : '#b91c1c',
      fillOpacity: 1,
    }).addTo(map);
    map.setView([p.lat, p.lng], Math.max(map.getZoom(), 10), { animate: true });
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled || !containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current, {
        scrollWheelZoom: false, // avoid scroll-trapping on mobile & desktop
        zoomControl: true,
        attributionControl: true,
      });
      mapRef.current = map;

      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer" target="_blank">OpenStreetMap</a> contributors',
        className: 'bw-map-tiles',
      }).addTo(map);

      const region = L.polygon(
        PRIMARY_SERVICE_REGION.coordinates.map(([lng, lat]) => [lat, lng] as [number, number]),
        { color: '#9a7d4e', weight: 2, fillColor: '#b89b6a', fillOpacity: 0.18 }
      )
        .bindTooltip(PRIMARY_SERVICE_REGION.label, { sticky: true })
        .addTo(map);

      SERVICE_LOCATIONS.forEach((l) => {
        L.circleMarker([l.lat, l.lng], {
          radius: 6,
          color: '#ffffff',
          weight: 2,
          fillColor: l.inPrimaryRegion ? '#9a7d4e' : '#3f3f46',
          fillOpacity: 1,
        })
          .bindTooltip(l.name, { direction: 'top', offset: [0, -6] })
          .addTo(map);
      });

      const hq = L.divIcon({
        className: 'bw-hq-icon',
        html: '<span style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:#111;color:#e8d5b0;font:600 11px/1 Georgia,serif;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)">BW</span>',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });
      L.marker([BUSINESS_LOCATION.lat, BUSINESS_LOCATION.lng], { icon: hq, title: 'Barrera Wallpaper', alt: 'Barrera Wallpaper location' })
        .bindTooltip('Barrera Wallpaper — North Miami Beach', { direction: 'top', offset: [0, -14] })
        .addTo(map);

      const bounds = region.getBounds();
      SERVICE_LOCATIONS.forEach((l) => bounds.extend([l.lat, l.lng]));
      map.fitBounds(bounds, { padding: [16, 16] });

      map.on('click', (e) => onPickRef.current?.(e.latlng.lat, e.latlng.lng));
      if (latestPointRef.current) applyPoint(latestPointRef.current);
    })();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      pointRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    applyPoint(point);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [point]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={ariaLabel}
      className="h-full w-full [&_.bw-map-tiles]:grayscale-[60%]"
    />
  );
}
