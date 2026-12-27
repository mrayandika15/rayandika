// Draws the dots of the Korean Halal Map page from the project's own data: node scripts/halal-map.mjs <restaurants.geojson> <countries-10m.json>
// The first file is public/data/restaurants.geojson in github.com/mrayandika15/korean-halal-map, the second comes with the npm package world-atlas (public domain, Natural Earth).
import { readFileSync, writeFileSync } from 'node:fs';
const [, , placesFile, worldFile] = process.argv, places = JSON.parse(readFileSync(placesFile, 'utf8')).features, world = JSON.parse(readFileSync(worldFile, 'utf8'));

// A flat map: a degree of longitude is shorter than a degree of latitude, by the cosine of the latitude.
const view = (west, east, south, north) => { const c = Math.cos((south + north) / 2 * Math.PI / 180), k = 1000 / ((east - west) * c); return { width: 1000, height: Math.round((north - south) * k), at: ([x, y]) => [(x - west) * c * k, (north - y) * k], in: ([x, y]) => x > west && x < east && y > south && y < north }; };
const korea = view(125.7, 131.05, 33.02, 38.72), seoul = view(126.76, 127.19, 37.42, 37.7);

// TopoJSON stores borders as arcs of small steps.
const { scale: [sx, sy], translate: [tx, ty] } = world.transform;
const arc = i => { let x = 0, y = 0; const line = world.arcs[i < 0 ? ~i : i].map(([dx, dy]) => [(x += dx) * sx + tx, (y += dy) * sy + ty]); return i < 0 ? line.reverse() : line; };
const land = world.objects.countries.geometries.find(g => g.properties.name === 'South Korea');
const outline = land.arcs.flat().map(ring => 'M' + ring.flatMap(arc).map(p => korea.at(p).map(Math.round).join(' ')).filter((p, i, all) => p !== all[i - 1]).join('L') + 'Z').filter(d => d.split('L').length > 4).join('');

// Every place is a line without length and with round ends: the shortest way to write a dot.
const dots = (map, kind) => [...new Set(places.filter(p => p.properties.category === kind && map.in(p.geometry.coordinates)).map(p => 'M' + map.at(p.geometry.coordinates).map(Math.round).join(' ')))].map(d => d + 'h0').join('');
const kinds = ['restaurant', 'mosque', 'accommodation', 'grocery'], layers = map => Object.fromEntries(kinds.map(kind => [kind, dots(map, kind)])), count = key => places.reduce((all, p) => { const name = p.properties[key] ?? 'none'; all[name] = (all[name] ?? 0) + 1; return all; }, {});
const cities = Object.entries({ Seoul: [126.98, 37.57], Busan: [129.05, 35.16], Jeju: [126.55, 33.43], Daegu: [128.6, 35.87], Daejeon: [127.39, 36.35], Gwangju: [126.85, 35.16] }).map(([name, at]) => { const [x, y] = korea.at(at); return { name, x: +(x / 10).toFixed(1), y: +(y / korea.height * 100).toFixed(1) }; });
const out = { total: places.length, kinds: count('category'), status: count('halalStatus'), city: count('city'), cities, korea: { height: korea.height, outline, ...layers(korea) }, seoul: { height: seoul.height, ...layers(seoul) } };
writeFileSync(new URL('../src/content/halal-map.json', import.meta.url), JSON.stringify(out) + '\n'); console.log(places.length, 'places,', Math.round(JSON.stringify(out).length / 1024), 'KB', out.kinds, out.status, out.city);
