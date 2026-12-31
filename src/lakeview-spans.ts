import type { Bridge } from './bridges.ts'
import { gradedCrossings, type Survey } from './graded-crossings.ts'
import { type Batch, type V } from './geometry.ts'

// Endpoints of the OSM crossings and metres ASL on their approaches.
// In the lower reaches of the three creeks the roadway and sidewalks
// share the broad slab. The underpasses below the railway use the DTM.
const survey: Survey[] = [
  [
    'Oakville Subdivision at Cooksville Creek',
    'rail',
    13.84,
    19,
    [1967, -5625.5, 85.28],
    [1981.5, -5625, 85.28],
  ],
  ['Oakville Subdivision at Cawthra', 'rail', 14.15, 21, [2528.5, -5603.5, 86.18], [2559.5, -5602, 86.31]],
  ['Oakville Subdivision at Dixie', 'rail', 14.27, 22, [4569.5, -5510.5, 88.97], [4600, -5510.5, 89.01]],
  ['Lakeshore Road East', 'road', 23.58, 24, [2093, -5995.2, 79.58], [2124, -5993.5, 79.6]],
  ['Lakeshore Road East', 'road', 29.43, 22, [3857.5, -5892.2, 84.19], [3872.5, -5891.4, 84.12]],
  ['Lakeshore Road East', 'road', 31.8, 22, [4415.5, -5858.7, 83.21], [4437.4, -5857.9, 83.22]],
  ['Waterfront Trail', 'walk', 4.05, 16, [2137, -6408, 77.12], [2168, -6411.5, 76.99]],
  ['Waterfront Trail', 'walk', 4.39, 18, [3897.5, -7200, 77.22], [3925.5, -7201, 77.34]],
  ['Waterfront Trail', 'walk', 4.36, 18, [4636.5, -6693, 77.88], [4667.5, -6681.5, 77.78]],
  ['Habitat access', 'road', 6.15, 16, [3956.5, -6964, 77.48], [3973.5, -6974, 77.61]],
  ['Creek access', 'road', 6.2, 16, [4014.5, -6245, 83.28], [4035, -6246.5, 82.95]],
  ['Cawthra Park path', 'walk', 3.06, 14, [2407, -5111.5, 88.53], [2419.5, -5107.5, 88.48]],
  ['Cawthra Park path', 'walk', 3.19, 14, [2336, -4889, 89.15], [2344, -4885.5, 89.06]],
  ['Serson Creek footbridge', 'walk', 3.19, 14, [3775, -5396.5, 88.16], [3786, -5396.5, 88.06]],
  ['Applewood Creek footbridge', 'walk', 3.18, 14, [4346.5, -5439.5, 88.33], [4359, -5434.5, 88.41]],
  ['Applewood Creek path', 'walk', 3.09, 14, [4397, -5471, 86.8], [4401.5, -5465.5, 86.88]],
  ['Applewood Creek path', 'walk', 3.06, 14, [4368.5, -5264, 88.96], [4364, -5257, 89.26]],
  ['Applewood Creek path', 'walk', 3.13, 14, [4407.5, -5108, 90.04], [4403.5, -5097, 89.95]],
  ['Applewood Creek path', 'walk', 3.12, 14, [4385.5, -5171.5, 90.13], [4394, -5179, 89.92]],
  ['Creek path', 'walk', 3.1, 14, [4239, -4203.5, 97.66], [4248.5, -4204, 97.88]],
  ['Creek path', 'walk', 3.13, 14, [4428, -4915.5, 92.69], [4436, -4910.5, 92.76]],
  ['Creek path', 'walk', 3.22, 14, [4370, -4662.5, 93.57], [4375.5, -4654.5, 93.32]],
  ['Creek path', 'walk', 3.11, 14, [4443, -4966, 90.87], [4452.5, -4965.5, 90.68]],
  ['Creek path', 'walk', 3.03, 14, [4411, -4713, 92.88], [4417.5, -4712, 92.72]],
]

// Weathered steel through-trusses over the outlets of the two restored
// creeks along the Jim Tovey waterfront. The outer chords rise towards
// midspan and the side frames stay open above the mesh safety barrier.
function truss(g: Batch, span: Bridge) {
  const russet = 0x733d2d,
    steel = 0x4b332b
  for (const side of [-1, 1]) {
    const p = (v: number, y: number): V => {
      const [x, z] = span.local(side * (span.width / 2 - 0.07), v)
      return [x, y, z]
    }
    const v = (i: number) => (i / 5 - 1) * span.half
    const h = (i: number) => 1.43 + 1.83 * Math.min(1, Math.min(i, 10 - i) / 2)
    for (let i = 0; i < 10; i++) {
      const a = v(i),
        b = v(i + 1)
      g.rod(p(a, 0.07), p(b, 0.07), 0.165, steel, 4)
      g.rod(p(a, h(i)), p(b, h(i + 1)), 0.167, russet, 4)
      g.rod(p(a, 0.05), p(a, h(i)), 0.11, russet, 4)
      g.rod(p(a, i < 5 ? h(i) : 0.14), p(b, i < 5 ? 0.14 : h(i + 1)), 0.109, russet, 4)
    }
    g.rod(p(v(10), 0.05), p(v(10), h(10)), 0.11, russet, 4)
  }
}

export function lakeviewSpans(Span: typeof Bridge) {
  const spans = gradedCrossings(Span, survey)
  for (const bridge of spans) {
    if (bridge.name !== 'Waterfront Trail' || bridge.x < 3800) continue
    const deck = bridge.buildDeck!.bind(bridge)
    bridge.buildDeck = (g, world) => {
      deck(g, world)
      truss(g, bridge)
    }
  }
  return spans
}
