/**
 * Geographic sanity checks for the service area data + generated KML.
 * Run: npx tsx scripts/validate-service-area.ts
 */
import { readFileSync } from 'fs';
import path from 'path';
import {
  BUSINESS_LOCATION,
  PRIMARY_SERVICE_REGION,
  SERVICE_LOCATIONS,
  pointInRing,
  checkServiceArea,
} from '../lib/service-area';

let failures = 0;
const ok = (cond: boolean, msg: string) => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}`);
  if (!cond) failures++;
};

const ring = PRIMARY_SERVICE_REGION.coordinates;
// Florida bounding box (approx.): lng -87.7..-79.8, lat 24.3..31.1
const inFlorida = ([lng, lat]: [number, number]) => lng >= -87.7 && lng <= -79.8 && lat >= 24.3 && lat <= 31.1;

ok(ring.length >= 4, `Polygon has ${ring.length} vertices (>= 4)`);
ok(ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1], 'Polygon ring is closed');
ok(ring.every(inFlorida), 'All polygon vertices are inside Florida bounding box');

// Shoelace: positive = counter-clockwise (OGC / KML recommended for outer boundaries)
const area2 = ring.slice(0, -1).reduce((acc, [x1, y1], i) => {
  const [x2, y2] = ring[i + 1];
  return acc + (x1 * y2 - x2 * y1);
}, 0);
console.log(`INFO  Ring orientation: ${area2 > 0 ? 'counter-clockwise' : 'clockwise'} (KML renders both)`);

ok(pointInRing(BUSINESS_LOCATION.lat, BUSINESS_LOCATION.lng, ring), 'Business location is inside primary service region');
for (const l of SERVICE_LOCATIONS) {
  ok(inFlorida([l.lng, l.lat]), `${l.name} coordinates are in Florida`);
  ok(pointInRing(l.lat, l.lng, ring) === l.inPrimaryRegion, `${l.name} inPrimaryRegion=${l.inPrimaryRegion} matches polygon`);
}

// Known reference points
const refs: Array<[string, number, number, string]> = [
  ['Downtown Miami (Bayfront Park)', 25.7753, -80.1863, 'inside'],
  ['Homestead', 25.4687, -80.4776, 'inside'],
  ['Fort Lauderdale (Broward)', 26.1224, -80.1373, 'outside'],
  ['Hollywood, FL (Broward)', 26.0112, -80.1495, 'outside'],
  ['Palm Beach (Worth Ave)', 26.7019, -80.0373, 'near-listed-location'],
  ['Orlando', 28.5384, -81.3789, 'outside'],
];
for (const [name, lat, lng, expected] of refs) {
  const r = checkServiceArea(lat, lng);
  ok(r.status === expected, `${name} → ${r.status} (expected ${expected})`);
}

const kml = readFileSync(path.join(__dirname, '..', 'public', 'service-area.kml'), 'utf8');
ok(kml.includes('xmlns="http://www.opengis.net/kml/2.2"'), 'KML declares 2.2 namespace');
ok((kml.match(/<Placemark/g) || []).length === 2 + SERVICE_LOCATIONS.length, 'KML placemark count matches data');

console.log(failures === 0 ? '\nAll checks passed.' : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
