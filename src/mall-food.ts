import { type Batch, types } from './geometry.ts'
import { type facade, silver } from './architecture.ts'
import { lettering, swing, warm, windowWall, wordmark } from './mall-glass.ts'

type Face = ReturnType<typeof facade>
const ink = 0x171b1d

// Tubular outlines fitted to the vertically folded cladding of the Food
// District sign. Keep each letter independent of the seams between the fins.
const paths: Record<string, string> = {
  F: '400006 0333',
  O: '011030414536160501',
  D: '06003041453606',
  I: '2026',
  S: '413010010213334445361605',
  T: '0040 2026',
  R: '0006 003041423303 2346',
  C: '4130100105163645',
  H: '0006 4046 0343',
  E: '40000646 0333',
}
function wallLogo(g: Batch, f: Face) {
  const trace = (word: string, u: number, y: number, vertical = false) => {
    const scale = vertical ? 0.038 : 0.169
    const pt = (index: number, path: string, i: number, d: number) => {
      const a = Number(path[i]) * scale + index * scale * 6.6
      const b = Number(path[i + 1]) * scale
      return vertical ? f.p(u + b, y + a, d) : f.p(u + a, y - b, d)
    }
    for (const [j, letter] of [...word].entries()) {
      for (const path of paths[letter].split(' ')) {
        for (let i = 2; i + 1 < path.length; i += 2) {
          for (const [d, r, c] of [
            [-1.21, scale * 0.84, 0xf5f2e6],
            [-1.31, scale * 0.61, ink],
          ]) {
            g.rod(pt(j, path, i - 2, d), pt(j, path, i, d), r, c, 5)
          }
        }
      }
    }
  }
  trace('FOOD', 10.17, 7.03)
  trace('DISTRICT', 10.17, 5.54)
  trace('THE', 9.41, 6.11, true)
}

export function market(g: Batch, glazing: Batch | undefined, f: Face) {
  const { box, p, sign } = f
  box(0, 13.89, 1.91, 41.4, 0.34, 4.68, 0xd6d4c8)
  box(0, 6.92, 2.21, 41, 13.84, 2.91, 0x875443, types.brick)
  for (const s of [-1, 1]) box(s * 13.47, 6.92, 1.59, 14.04, 13.84, 3.62, 0x8c5746, types.brick)
  // A deep black mullion grid frames the recessed second floor gallery.
  box(0, 8.72, 0.69, 12.87, 8.24, 0.14, 0x7a928e, types.mirror)
  box(0, 4.98, -0.2, 12.9, 0.38, 2.47, 0x1f2526)
  box(0, 10.21, -0.21, 12.9, 0.32, 2.41, 0x272a2a)
  windowWall(g, glazing, f, 0, 5.09, 12.79, -1.59, 12.9, 10, ink, 0x809593)
  for (const h of [6.21, 10.32]) box(0, h, -1.61, 12.92, 0.11, 0.22, ink)
  for (const u of [-5.41, -4.92, 4.92, 5.41]) {
    box(u, 7.79, -0.37, 0.079, 4.016, 0.173, 0xc2b997, types.glow)
    box(u, 9.87, -0.45, 0.33, 0.05, 1.01, warm, types.glow)
  }
  box(0, 11.51, -1.18, 12.97, 2.37, 0.76, ink)
  wordmark(g, f, 0, 11.36, -1.79, 8.6)
  for (const u of [-6.46, 6.46]) box(u, 8.94, -0.72, 0.25, 7.99, 2.23, ink)
  box(0, 12.95, -0.64, 13.2, 0.27, 2.31, ink)
  // Lower doors sit to the right of the window. A suspended steel brow
  // overhangs them and tracks the rectangular upper bay.
  box(0, 2.19, 0.63, 12.87, 4.38, 0.12, 0x343632)
  box(-3.74, 2.23, -0.52, 5.4, 4.46, 1.38, 0x8f5544, types.brick)
  // The menu of individual merchants is set in a four-column dark
  // window to the left of the glazed doors.
  box(-3.906, 2.1, -1.26, 3.746, 3.64, 0.26, 0x554438)
  for (let j = -2; j <= 2; j++) {
    box(-3.906 + j * 0.922, 2.104, -1.439, 0.051, 3.615, 0.09, ink)
    box(-3.906, 2.104 + j * 0.887, -1.439, 3.716, 0.048, 0.088, ink)
  }
  for (let j = 0; j < 12; j++) {
    const u = -5.291 + (j % 4) * 0.922,
      y = 3.433 - Math.floor(j / 4) * 0.891
    if (j === 3 || j === 8) lettering(g, f, j === 3 ? 367 : 334, u, y, -1.446, 0.861, 0.177)
    else {
      const c = [0xb06431, 0xddd3bb, 0xcba454][j % 3]
      g.rod(p(u - 0.12, y + 0.037, -1.435), p(u + 0.117, y + 0.037, -1.435), 0.094, c, 7, 0.038)
      box(u, y - 0.13, -1.437, 0.469, 0.042, 0.026, c)
    }
  }
  box(-3.906, 0.648, -1.437, 3.699, 0.193, 0.052, 0x833a2f)
  windowWall(g, glazing, f, -3.906, 0.336, 3.893, -1.492, 3.731, 4, ink, 0x969381)
  swing(g, glazing, f, 2.69, -1.22, 6, 1.12, 3.13)
  windowWall(g, glazing, f, 2.69, 3.33, 4.09, -1.22, 6.82, 6, ink)
  box(0, 4.32, -1.56, 13.24, 0.37, 3.42, 0x242727)
  box(0, 4.19, -3.27, 13.47, 0.08, 0.19, silver)
  for (let j = -3; j <= 3; j++) box(j * 1.81, 4.13, -2.73, 0.22, 0.063, 0.18, warm, types.glow)
  // The pale folded screen faces the western car park. A projecting corner
  // and narrow vertical light slots continue around the Rec Room return.
  box(13.86, 6.8, -0.4, 12.1, 13.44, 0.51, 0x342f30, types.panel)
  // Individual folded aluminium returns, sloping from the dark wall to
  // the illuminated raised sill. Keep the letters proud of the high edges.
  const blade = (i: number, y: number, far = false) => p(9.029 + 1.09 * i, y, far ? -0.71 : -1.093)
  for (let i = 0; i < 9; i++) {
    g.quad(blade(i, 2.23, true), blade(i + 1, 2.23), blade(i + 1, 10.28), blade(i, 10.28, true), 0xe0e0d9)
    g.quad(
      blade(i + 1, 2.23),
      blade(i + 1, 2.23, true),
      blade(i + 1, 10.28, true),
      blade(i + 1, 10.28),
      0x948e88,
    )
    for (const h of [2.23, 10.28]) g.tri(blade(i, h, true), blade(i + 1, h, true), blade(i + 1, h), 0xc3c1b7)
  }
  for (const u of [7.41, 12.291]) {
    box(u, 1.274, -0.762, 1.841, 2.611, 0.29, 0x56433c)
    box(u, 2.557, -0.919, 1.915, 0.111, 0.27, 0x88807b)
    box(u + 0.617, 1.031, -0.953, 0.063, 0.211, 0.116, silver)
  }
  for (const u of [9.95, 14.01, 17.86]) box(u, 1.36, -0.82, 0.13, 2.82, 0.16, 0x56514d)
  wallLogo(g, f)
  for (const u of [19.33, 20.23]) box(u, 6.77, -0.74, 0.103, 13.33, 0.19, warm, types.glow)
  // The western restaurant has a glass dining room behind exposed mullions
  // and a metal awning supporting individual letters on an open steel frame.
  for (let i = 0; i < 8; i++) box(-14.427 + i * 0.71, 10.21, -0.32, 0.25, 6.49, 0.34, 0x623f39)
  sign(47, -12.17, 10.85, -0.58, 2.29, 2.27)
  sign(46, -8.72, 10.83, -0.58, 3.13, 1.36)
  box(-13.5, 2.44, -0.33, 12.86, 4.88, 0.23, 0x252523)
  box(-13.5, 0.85, -0.91, 12.83, 0.48, 0.92, 0x64432a)
  windowWall(g, glazing, f, -13.5, 0.29, 4.86, -1.58, 12.87, 8, ink)
  box(-13.5, 5.01, -1.48, 13.05, 0.29, 3.47, ink)
  for (let i = 0; i < 6; i++) {
    const u = -18.74 + i * 2.1
    box(u, 3.87, -0.91, 0.038, 1.91, 0.041, ink)
    box(u, 3.07, -0.91, 0.43, 0.11, 0.45, warm, types.glow)
    for (const v of [-2.97, -1.03]) box(u, 2.47, v, 0.093, 4.93, 0.091, ink)
    g.rod(p(u, 5.17, -1.31), p(u, 6.49, -2.99), 0.034, ink, 4)
    box(u, 5.81, -2.99, 0.076, 1.52, 0.088, ink)
  }
  for (const h of [5.31, 6.47]) box(-13.5, h, -2.99, 12.87, 0.072, 0.081, ink)
  lettering(g, f, 19, -13.5, 5.92, -3.09, 14.3, 1.93)
  // La Carnita. Its brick parapet rises above both of the adjacent
  // elevations. Three tall lights, horizontal transoms and deep surrounds
  // wrap the NW corner of the former Target.
  box(-17.691, 10.312, 1.948, 5.961, 10.879, 4.654, 0xa0644d, types.brick)
  box(-17.692, 15.783, 1.947, 6.089, 0.164, 4.839, ink)
  for (let i = -1; i <= 1; i++) {
    const u = -17.691 + i * 1.641
    box(u, 10.903, -0.494, 1.167, 7.439, 0.387, ink)
    box(u, 10.902, -0.708, 1.016, 7.233, 0.082, 0x6d8b94, types.mirror)
    for (let j = -3; j <= 3; j++) box(u, 10.902 + j * 0.918, -0.762, 1.046, 0.064, 0.11, ink)
    box(u + 0.664, 14.267, -0.443, 0.089, 0.223, 0.221, ink)
    box(u + 0.664, 14.147, -0.486, 0.081, 0.052, 0.119, warm, types.glow)
  }
  box(-17.302, 3.853, -1.763, 4.312, 0.373, 0.31, 0xcb6e33)
  box(-17.302, 4.309, -1.986, 4.592, 0.587, 0.118, 0x34241d)
  lettering(g, f, 367, -17.302, 4.279, -2.088, 4.639, 0.84)
  for (const u of [-18.653, -16.349, -14.045, -10.681]) {
    box(u, 0.263, -3.165, 2.197, 0.53, 0.683, 0x4a4b49)
    box(u, 0.701, -3.164, 2.138, 0.402, 0.594, 0x4c6136)
    for (const d of [-0.811, -0.413, 0, 0.413, 0.811]) {
      g.ball(
        ...p(u + d, 0.863, -3.163),
        0.309,
        0.229 + 0.092 * Math.cos(29 * (u + d)),
        0.317,
        d > 0 ? 0x618242 : 0x6a813a,
        6,
        4,
      )
    }
  }
}
