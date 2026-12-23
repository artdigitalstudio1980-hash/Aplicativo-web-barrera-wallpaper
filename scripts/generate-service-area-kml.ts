/**
 * Generates public/service-area.kml (KML 2.2) from lib/service-area.ts.
 * Run: npx tsx scripts/generate-service-area-kml.ts
 */
import { writeFileSync } from 'fs';
import path from 'path';
import {
  BUSINESS_LOCATION,
  BUSINESS_FULL_ADDRESS,
  PRIMARY_SERVICE_REGION,
  SERVICE_LOCATIONS,
} from '../lib/service-area';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

const coord = (lng: number, lat: number) => `${lng.toFixed(5)},${lat.toFixed(5)},0`;

const ring = PRIMARY_SERVICE_REGION.coordinates.map(([lng, lat]) => coord(lng, lat)).join(' ');

const listed = SERVICE_LOCATIONS.map(
  (l) => `      <Placemark id="loc-${esc(l.id)}">
        <name>${esc(l.name)}</name>
        <description>${esc(l.note)}</description>
        <styleUrl>#${l.inPrimaryRegion ? 'serviceLocation' : 'additionalLocation'}</styleUrl>
        <Point><coordinates>${coord(l.lng, l.lat)}</coordinates></Point>
      </Placemark>`
).join('\n');

const kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document id="barrera-wallpaper-service-area">
    <name>Barrera Wallpaper — Wallpaper Installation Service Areas</name>
    <description>${esc(
      `Service area for Barrera Wallpaper (${BUSINESS_FULL_ADDRESS}, ${BUSINESS_LOCATION.phoneDisplay}). ` +
        'Primary region: Greater Miami Area (Miami-Dade County). Additional listed locations are shown as markers. ' +
        'https://barrerawallpaper.com/service-areas/'
    )}</description>
    <Style id="business">
      <IconStyle><color>ff000000</color><scale>1.3</scale>
        <Icon><href>https://maps.google.com/mapfiles/kml/paddle/blu-stars.png</href></Icon>
      </IconStyle>
    </Style>
    <Style id="serviceLocation">
      <IconStyle><color>ff6a9bb8</color><scale>0.9</scale>
        <Icon><href>https://maps.google.com/mapfiles/kml/shapes/placemark_circle.png</href></Icon>
      </IconStyle>
    </Style>
    <Style id="additionalLocation">
      <IconStyle><color>ff3f3f46</color><scale>0.9</scale>
        <Icon><href>https://maps.google.com/mapfiles/kml/shapes/placemark_circle.png</href></Icon>
      </IconStyle>
    </Style>
    <Style id="primaryRegion">
      <LineStyle><color>ff6a9bb8</color><width>2</width></LineStyle>
      <PolyStyle><color>406a9bb8</color></PolyStyle>
    </Style>
    <Folder id="business-location">
      <name>Business Location</name>
      <Placemark id="barrera-wallpaper-hq">
        <name>${esc(BUSINESS_LOCATION.name)}</name>
        <address>${esc(BUSINESS_FULL_ADDRESS)}</address>
        <phoneNumber>tel:${esc(BUSINESS_LOCATION.phone)}</phoneNumber>
        <description>${esc(`Wallpaper installation & design. ${BUSINESS_LOCATION.phoneDisplay} · ${BUSINESS_LOCATION.email}`)}</description>
        <styleUrl>#business</styleUrl>
        <Point><coordinates>${coord(BUSINESS_LOCATION.lng, BUSINESS_LOCATION.lat)}</coordinates></Point>
      </Placemark>
    </Folder>
    <Folder id="service-regions">
      <name>Service Regions</name>
      <Placemark id="region-${esc(PRIMARY_SERVICE_REGION.id)}">
        <name>${esc(PRIMARY_SERVICE_REGION.label)}</name>
        <description>${esc(`Boundary source: ${PRIMARY_SERVICE_REGION.source}`)}</description>
        <styleUrl>#primaryRegion</styleUrl>
        <Polygon>
          <tessellate>1</tessellate>
          <outerBoundaryIs>
            <LinearRing>
              <coordinates>${ring}</coordinates>
            </LinearRing>
          </outerBoundaryIs>
        </Polygon>
      </Placemark>
    </Folder>
    <Folder id="service-locations">
      <name>Listed Service Locations</name>
${listed}
    </Folder>
  </Document>
</kml>
`;

const out = path.join(__dirname, '..', 'public', 'service-area.kml');
writeFileSync(out, kml, 'utf8');
console.log(`Wrote ${out} (${kml.length} bytes)`);
