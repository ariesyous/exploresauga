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
  box(0, 8.72, 0.69, 12.87, 8.24, 0.14, 0x4f4d3c, types.panel)
  box(0, 4.98, -0.2, 12.9, 0.38, 2.47, 0x1f2526)
  box(0, 10.21, -0.21, 12.9, 0.32, 2.41, 0x272a2a)
  windowWall(g, glazing, f, 0, 5.09, 12.79, -1.59, 12.9, 10, ink, 0x809593)
  for (const h of [6.21, 10.32]) box(0, h, -1.61, 12.92, 0.11, 0.22, ink)
  for (const u of [-4.61, -1.55, 1.55, 4.61]) {
    box(u, 7.7, -0.37, 0.39, 5.15, 0.5, 0xb7bc95, types.glow)
    box(u, 9.87, -0.45, 0.65, 0.05, 1.01, warm, types.glow)
  }
  box(0, 11.51, -1.18, 12.97, 2.37, 0.76, ink)
  wordmark(g, f, 0, 11.36, -1.79, 8.6)
  for (const u of [-6.46, 6.46]) box(u, 8.94, -0.72, 0.25, 7.99, 2.23, ink)
  box(0, 12.95, -0.64, 13.2, 0.27, 2.31, ink)
  // Lower doors sit to the right of the window. A suspended steel brow
  // overhangs them and tracks the rectangular upper bay.
  box(0, 2.19, 0.63, 12.87, 4.38, 0.12, 0x343632)
  box(-3.74, 2.23, -0.52, 5.4, 4.46, 1.38, 0x8f5544, types.brick)
  box(-4.07, 2.1, -1.26, 3.38, 3.64, 0.26, 0xa69859, types.glow)
  for (let i = 0; i < 4; i++)
    box(-4.07, 0.59 + i * 0.84, -1.47, 3.26, 0.29, 0.22, i % 2 === 0 ? 0xb56637 : 0xceb55a)
  swing(g, glazing, f, 2.69, -1.22, 6, 1.12, 3.13)
  windowWall(g, glazing, f, 2.69, 3.33, 4.09, -1.22, 6.82, 6, ink)
  box(0, 4.32, -1.56, 13.24, 0.37, 3.42, 0x242727)
  box(0, 4.19, -3.27, 13.47, 0.08, 0.19, silver)
  for (let j = -3; j <= 3; j++) box(j * 1.81, 4.13, -2.73, 0.22, 0.063, 0.18, warm, types.glow)
  // The pale folded screen faces the western car park. A projecting corner
  // and narrow vertical light slots continue around the Rec Room return.
  box(13.86, 6.8, -0.4, 12.1, 13.44, 0.51, 0x342f30, types.panel)
  for (let i = 0; i < 9; i++) box(9.56 + i * 1.09, 6.24, -0.81, 1.04, 8.01, 0.36, i % 2 ? 0xb7b6b1 : 0xc0c1bc)
  for (const u of [9.95, 14.01, 17.86]) box(u, 1.36, -0.82, 0.13, 2.82, 0.16, 0x56514d)
  wallLogo(g, f)
  for (const u of [19.33, 20.23]) box(u, 6.77, -0.74, 0.103, 13.33, 0.19, warm, types.glow)
  // The western restaurant has a glass dining room behind exposed mullions
  // and a metal awning supporting individual letters on an open steel frame.
  for (let i = 0; i < 14; i++) box(-19.6 + i * 0.78, 10.21, -0.32, 0.25, 6.49, 0.34, 0x623f39)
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
}
