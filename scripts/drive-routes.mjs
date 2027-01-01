// Plot the timed drives along mapped streets and save them for the game.
//   node scripts/drive-routes.mjs
// Each leg takes the quickest legal way between its waypoints. Gates stand
// after every turn and at most 420 m apart, so the next one is easy to find.
import { readFileSync, writeFileSync } from 'node:fs'
import { downtown } from '../src/tiles.ts'

const json = (path) => JSON.parse(readFileSync(new URL('../public/' + path, import.meta.url)))
const routes = [
  {
    id: 'centre',
    name: 'City Centre loop',
    about: 'Up Hurontario, around Square One and past City Hall to Absolute World.',
    via: [
      [701, -45.9],
      [945, 420],
      [-290, 250],
      [800, -45],
    ],
  },
  {
    id: 'hurontario',
    name: 'Hurontario to the harbour',
    about: 'From the towers through Cooksville and down to the lighthouse.',
    via: [
      [880, -130],
      [700, -2100],
      [530, -5000],
      [-60, -6110],
    ],
  },
  {
    id: 'lakeshore',
    name: 'Lakeshore run',
    about: 'Port Credit to the Small Arms building, with the lake on your right.',
    via: [
      [-60, -6110],
      [1500, -6000],
      [4480, -5800],
    ],
  },
  {
    id: 'go',
    name: 'GO station run',
    about: 'Cooksville to Meadowvale by way of Erindale and Streetsville. Bring patience.',
    via: [
      [700, -1700],
      [-3060, 30],
      [-4350, 3250],
      [-5010, 7340],
    ],
  },
]

const speed = {
  motorway: 0.5,
  motorway_link: 0.5,
  trunk: 16,
  primary: 19,
  secondary: 18,
  tertiary: 14,
  residential: 8,
  unclassified: 9,
  primary_link: 12,
  secondary_link: 12,
  tertiary_link: 10,
  service: 2.2,
}
const roads = []
const city = json('city.json')
for (const r of city.roads) roads.push(r)
for (const key of json('districts/index.json').tiles) {
  const [x, z] = key.split('_').map(Number)
  if (x < -8 || x > 5 || z > 8) continue
  for (const r of json('districts/' + key + '.json').roads)
    if (!r.p.every((q) => downtown(...q))) roads.push(r)
}
const nodes = []
const cell = new Map()
const near = (x, z, r) => {
  const found = []
  for (let i = Math.floor((x - r) / 4); i <= Math.floor((x + r) / 4); i++)
    for (let j = Math.floor((z - r) / 4); j <= Math.floor((z + r) / 4); j++)
      for (const k of cell.get(i + ',' + j) ?? [])
        if (Math.hypot(nodes[k].x - x, nodes[k].z - z) <= r) found.push(k)
  return found
}
function node(x, z) {
  const same = near(x, z, 0.45)[0]
  if (same !== undefined) return same
  const key = Math.floor(x / 4) + ',' + Math.floor(z / 4)
  if (!cell.has(key)) cell.set(key, [])
  cell.get(key).push(nodes.length)
  return nodes.push({ x, z, out: [] }) - 1
}
for (const r of roads) {
  const v = speed[r.kind]
  if (!v || r.width < 4.5) continue
  for (let i = 1; i < r.p.length; i++) {
    const a = node(...r.p[i - 1]),
      b = node(...r.p[i])
    const time = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].z - nodes[b].z) / v
    nodes[a].out.push({ to: b, time, r })
    if (!r.oneway) nodes[b].out.push({ to: a, time, r })
  }
}
// Any through street near the waypoint will do, on either carriageway.
const around = ([x, z]) => {
  for (const r of [40, 75, 130, 240]) {
    const all = near(x, z, r).filter((k) => nodes[k].out.some((e) => speed[e.r.kind] >= 14))
    if (all.length)
      return all.sort(
        (a, b) => Math.hypot(nodes[a].x - x, nodes[a].z - z) - Math.hypot(nodes[b].x - x, nodes[b].z - z),
      )
  }
  throw new Error('No street near ' + [x, z])
}
// Dijkstra over edges, so a sharp turn can cost a few seconds.
function path(from, to, arriving) {
  const best = new Map(),
    back = new Map(),
    heap = [[0, from, arriving]]
  const push = (e) => {
    heap.push(e)
    let i = heap.length - 1
    while (i && heap[(i - 1) >> 1][0] > e[0]) {
      heap[i] = heap[(i - 1) >> 1]
      i = (i - 1) >> 1
    }
    heap[i] = e
  }
  const pop = () => {
    const top = heap[0],
      e = heap.pop()
    if (heap.length) {
      let i = 0
      for (;;) {
        let c = 2 * i + 1
        if (c >= heap.length) break
        if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++
        if (heap[c][0] >= e[0]) break
        heap[i] = heap[c]
        i = c
      }
      heap[i] = e
    }
    return top
  }
  while (heap.length) {
    const [t, k, prev] = pop()
    const id = prev + ':' + k
    if (to.has(k)) {
      const list = []
      for (let s = id; s; s = back.get(s)) list.push(+s.split(':')[1])
      return list.reverse()
    }
    if (best.has(id)) continue
    best.set(id, t)
    for (const e of nodes[k].out) {
      let turn = 0
      if (prev !== undefined) {
        const a = Math.atan2(nodes[k].x - nodes[prev].x, nodes[k].z - nodes[prev].z),
          b = Math.atan2(nodes[e.to].x - nodes[k].x, nodes[e.to].z - nodes[k].z)
        turn = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)))
        if (turn > 2.6) continue
      }
      const next = k + ':' + e.to
      if (best.has(next)) continue
      const time = t + e.time + turn * 2.2
      if ((best.get('q' + next) ?? Infinity) <= time) continue
      best.set('q' + next, time)
      back.set(next, id)
      push([time, e.to, k])
    }
  }
  throw new Error('No way through from ' + [nodes[from].x, nodes[from].z])
}
const out = routes.map(({ id, name, about, via }) => {
  let list = [around(via[0])[0]]
  for (const stop of via.slice(1))
    list.push(...path(list.at(-1), new Set(around(stop)), list.at(-2)).slice(1))
  const edge = (i) =>
    nodes[list[i]].out.filter((e) => e.to === list[i + 1]).sort((a, b) => a.time - b.time)[0].r
  // Keep right on two-way streets. One-way carriageways have their own line.
  const line = []
  list.forEach((k, i) => {
    const shift = (j) => {
      const r = edge(j),
        a = nodes[list[j]],
        b = nodes[list[j + 1]],
        l = Math.hypot(b.x - a.x, b.z - a.z),
        s = r.oneway ? 0 : r.width / 4
      return [((b.z - a.z) / l) * s, (-(b.x - a.x) / l) * s]
    }
    const a = shift(Math.max(0, i - 1)),
      b = shift(Math.min(list.length - 2, i))
    line.push([nodes[k].x + (a[0] + b[0]) / 2, nodes[k].z + (a[1] + b[1]) / 2])
  })
  const lengths = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]))
  const total = lengths.reduce((a, b) => a + b, 0)
  const at = (d) => {
    let i = 0
    while (i < lengths.length - 1 && d > lengths[i]) d -= lengths[i++]
    const t = Math.min(1, d / lengths[i])
    return [line[i][0] + (line[i + 1][0] - line[i][0]) * t, line[i][1] + (line[i + 1][1] - line[i][1]) * t]
  }
  const heading = (d) => {
    const a = at(Math.max(0, d - 9)),
      b = at(Math.min(total, d + 9))
    return Math.atan2(b[0] - a[0], b[1] - a[1])
  }
  const gates = []
  let last = 0
  for (let d = 60; d < total - 60; d += 5) {
    const bend = Math.abs(Math.sin((heading(d - 15) - heading(d - 60)) / 2)) > 0.38
    if ((bend && d - last > 90) || d - last >= 420) {
      gates.push(d)
      last = d
    }
  }
  gates.push(total)
  const round = (p) => p.map((v) => Math.round(v * 10) / 10)
  return {
    id,
    name,
    about,
    metres: Math.round(total),
    yaw: +heading(0).toFixed(3),
    line: line.map(round),
    gates: gates.map((d) => round(at(d))),
  }
})
for (const r of out) console.log(r.id, r.metres + ' m', r.gates.length + ' gates', r.line.length + ' points')
writeFileSync(
  new URL('../src/drive-routes.json', import.meta.url),
  '[\n' + out.map((r) => '  ' + JSON.stringify(r)).join(',\n') + '\n]\n',
)
