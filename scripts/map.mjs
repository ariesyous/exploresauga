// Run manually. Routine builds and players only read the reviewed snapshot.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import osmtogeojson from 'osmtogeojson'

const bbox = [43.5748, -79.6628, 43.6048, -79.6209]
const query = `[out:json][timeout:100][bbox:${bbox.join(',')}];(
  way[highway];way[building];way["building:part"];way[leisure];way[landuse];way[natural];
  way[amenity~"^(fountain|parking)$"];way[water];way[man_made=bridge];
  rel[type=multipolygon][building];rel[type=multipolygon][leisure];rel[type=multipolygon][natural];
  node[natural=tree];node[amenity=bench];node[highway=street_lamp];
);out body;>;out skel qt;`
await mkdir('.cache', { recursive: true })
const file = process.argv[2] || '.cache/overpass.json'
if (!process.argv[2]) {
  execFileSync(
    'curl',
    [
      '-fsS',
      '--compressed',
      '--max-time',
      '150',
      '--retry',
      '2',
      '-A',
      'ExploreSauga/1.0 (https://github.com/ariesyous/exploresauga)',
      '-G',
      '--data-urlencode',
      'data=' + query,
      'https://overpass-api.de/api/interpreter',
      '-o',
      file,
    ],
    { stdio: 'inherit' },
  )
}
const source = JSON.parse(await readFile(file, 'utf8'))
if (source.remark) throw new Error(source.remark)
const geo = osmtogeojson(source, { flatProperties: true })
const origin = [-79.6425933, 43.5878932] // Celebration Square. Units are metres, +Z points up the square.
const rotation = 0.855
const c = Math.cos(rotation),
  s = Math.sin(rotation)
function project([lng, lat]) {
  const e = (lng - origin[0]) * 80767,
    n = (lat - origin[1]) * 111100
  return [Math.round((c * e + s * n) * 10) / 10, Math.round((-s * e + c * n) * 10) / 10]
}
const map = {
  source: '© OpenStreetMap contributors, ODbL 1.0',
  timestamp: source.osm3s.timestamp_osm_base,
  bbox,
  origin,
  rotation,
  bounds: [-820, -900, 1180, 1100],
  buildings: [],
  roads: [],
  surfaces: [],
  trees: [],
  lamps: [],
  benches: [],
}
const inside = ([x, z]) => x >= -1020 && x <= 1380 && z >= -1100 && z <= 1300
const number = (v) => parseFloat(v) || 0
const heights = {
  house: 7,
  residential: 10,
  retail: 10,
  garage: 3,
  apartments: 33,
  civic: 16,
  office: 26,
  university: 18,
  tower: 45,
  school: 9,
}
const widths = {
  motorway: 13,
  motorway_link: 6,
  primary: 11,
  primary_link: 6,
  secondary: 10,
  tertiary: 8,
  unclassified: 7,
  residential: 7,
  service: 5,
  living_street: 5,
  busway: 7,
  footway: 2,
  cycleway: 3,
  path: 2,
  steps: 2,
  pedestrian: 5,
  track: 3,
}
for (const { geometry: g, properties: t } of geo.features) {
  const id = Number(t.id.split('/')[1])
  if (g.type === 'Point') {
    const p = project(g.coordinates)
    if (inside(p)) {
      if (t.natural === 'tree') map.trees.push(p)
      if (t.highway === 'street_lamp') map.lamps.push(p)
      if (t.amenity === 'bench') map.benches.push(p)
    }
    continue
  }
  if (
    t.location === 'underground' ||
    t.tunnel === 'yes' ||
    t.indoor ||
    (t.level && number(t.level) !== 0 && !t.building)
  )
    continue
  if (g.type === 'LineString' && t.highway in widths && t.area !== 'yes') {
    const p = g.coordinates.map(project)
    if (!p.some(inside)) continue
    const width = Math.min(19, number(t.width) || (number(t.lanes) ? 3.25 * number(t.lanes) : widths[t.highway]))
    map.roads.push({ p, width, name: t.name || '', kind: t.highway, oneway: t.oneway === 'yes' })
  }
  const polys = g.type === 'MultiPolygon' ? g.coordinates : g.type === 'Polygon' ? [g.coordinates] : []
  for (const [exterior, ...holes] of polys) {
    const p = exterior.slice(0, -1).map(project)
    if (p.length < 3 || !p.some(inside)) continue
    const shape = { p, ...(holes.length ? { holes: holes.map((r) => r.slice(0, -1).map(project)) } : {}) }
    if (t.building || t['building:part']) {
      const kind = t.building || 'part'
      if (['roof', 'bridge', 'canopy', 'no'].includes(kind) || number(t.min_height) > 4) continue
      const height = number(t.height) || Math.round(number(t['building:levels']) * 3.2) || heights[kind] || 9
      // Tiny facade details are included in their parent building.
      if (
        kind === 'part' &&
        (height < 17 ||
          Math.abs(
            p.reduce((s, [x, z], j) => s + x * p[(j + 1) % p.length][1] - z * p[(j + 1) % p.length][0], 0),
          ) < 180)
      )
        continue
      map.buildings.push({ id, ...shape, height, kind, ...(t.name ? { name: t.name } : {}) })
    } else {
      const kind =
        t.natural === 'water' || t.amenity === 'fountain'
          ? 'water'
          : ['park', 'garden', 'pitch', 'playground'].includes(t.leisure) ||
              ['grass', 'greenfield', 'recreation_ground'].includes(t.landuse) ||
              ['scrub', 'wood', 'grassland'].includes(t.natural)
            ? 'park'
            : t.amenity === 'parking' && !['underground', 'multi-storey'].includes(t.parking)
              ? 'parking'
              : ['retail', 'commercial'].includes(t.landuse) || t.highway === 'pedestrian'
                ? 'paving'
                : null
      if (kind) map.surfaces.push({ id, ...shape, kind })
    }
  }
}
if (
  ![20666451, 373162246, 55970881, 55970894, 142306241].every((id) => map.buildings.some((b) => b.id === id)) ||
  map.roads.length < 1000
) {
  throw new Error('Incomplete map or changed landmark IDs. Inspect before updating.')
}
await writeFile('public/city.json', JSON.stringify(map) + '\n')
console.log(map.timestamp, map.buildings.length, 'buildings,', map.roads.length, 'roads and paths')
