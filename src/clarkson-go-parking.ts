// 387570250 and 33599084. The NRC surface model puts the roof of the
// parking structure at 119.1 m and the neighbouring apartment at 155.3 m.
// The south mesh screen follows Canmenwalker's view (Commons 122351069).
import { facade } from './architecture.ts'
import { type Batch, type V, types } from './geometry.ts'
import { windowWall } from './mall-glass.ts'
import { type Point, type World } from './world.ts'

const sides = [-1, 1],
  angle = -0.046,
  turn = Math.PI / 2
const anthracite = 0x2d3642,
  concrete = 0xacaeac,
  silver = 0xb7bec2,
  lime = 0x80b536,
  white = 0xe9ece9

// Register both halves of the building for collision; draw only once.
export function garage(g: Batch, world: World, render: boolean, glass?: Batch) {
  const x = -6019.83,
    z = -6084.52
  const { box, p } = facade(g, x, z, angle)
  const local = (u: number, v: number): Point => {
    const [x, , z] = p(u, 0, v)
    return [x, z]
  }
  const w = 46.1,
    d = 54.51
  world.obstacle({ p: [local(-w, -d), local(w, -d), local(w, d), local(-w, d)], height: 18.681 })
  if (!render) return
  const start = g.positions.length,
    clear = glass?.positions.length ?? 0
  const pitch = 3.04
  box(0, 0.029, 0, 2 * w, 0.544, 2 * d, 0x868487, types.road)
  for (let j = 1; j <= 6; j++) {
    const y = j * pitch
    box(0, y, 0, w * 2, 0.334, d * 2, concrete, types.concrete)
    for (const side of sides) {
      box(side * (w - 1.98), y + 0.26, 0, 2.94, 0.722, 2 * d - 0.15, 0x6a7278)
      box(side * (w - 0.036), y + 0.173, 0, 0.386, 0.715, 2 * d, 0x53616d)
      box(side * (w + 0.144), y + 0.549, 0, 0.071, 0.107, 2 * d, silver)
      box(0, y + 0.217, side * (d - 0.12), w * 2, 0.966, 0.225, 0x757e87)
      // Headlights and the coloured silhouettes behind the slotted wall.
      for (let i = 0; i < 20; i++) {
        if ((i + j * 3 + side) % 4 === 0) continue
        const v = -50.12 + i * 5.205,
          s = -1.906 + y
        const col = [0x5b5e62, 0x3e4650, 0xa4acb5, 0x734643, 0x444f6e][(3 * i + j) % 5]
        box(side * (w - 3.033), s - 0.203, v, 4.583, 0.716, 1.91, col)
        box(side * (w - 3.133), s + 0.389, v, 2.706, 0.524, 1.777, 0x27323e)
      }
    }
  }
  for (let i = -5; i <= 5; i++) {
    for (const u of [-45.56, -26.86, -9.139, 9.139, 26.86, 45.56]) {
      box(u, 9.16, i * 10.714, 0.64, 18.56, 0.741, concrete)
    }
    for (const side of sides) {
      box(side * (w + 0.231), 9.428, i * 10.713, 0.292, 18.589, 0.342, anthracite)
      const u = side * (w + 0.159),
        v = i * 10.713
      for (let k = 0; k < 6; k++)
        g.quad(
          p(u, k * pitch + 0.621, v - 5.34),
          p(u, k * pitch + 0.621, v + 5.34),
          p(u, k * pitch + 2.79, v + 5.34),
          p(u, k * pitch + 2.79, v - 5.34),
          0x3e4b54,
          types.fence,
          10.71,
          2.17,
        )
    }
  }
  // A convex screen flares out above the green ground floor. The white
  // diagonal braces are structural, not a texture on a solid parking box.
  const shell = (u: number, t: number): V => p(u, 2.683 + t * 16.143, -d - 0.071 - t * (4.82 - 2 * t))
  for (let i = 0; i < 25; i++) {
    const a = w * ((2 * i) / 25 - 1),
      b = w * ((2 * (i + 1)) / 25 - 1)
    for (let k = 0; k < 4; k++) {
      const v = k / 4,
        t = (k + 1) / 4
      g.quad(shell(a, v), shell(b, v), shell(b, t), shell(a, t), 0x45515c, types.fence, 3.68, 4.131)
      g.rod(shell(a, v), shell(a, t), 0.074, 0x697681, 4)
      if (i % 3 === 0) g.rod(shell(a, v), shell(b, t), 0.065, silver, 4)
    }
  }
  for (const s of sides) {
    for (let k = 0; k < 8; k++) g.rod(shell(s * w, k / 8), shell(s * w, (k + 1) / 8), 0.447, white, 6)
    box(s * 31.89, 1.4, -d - 0.205, 25.25, 3.14, 0.555, lime, types.panel)
    box(s * 31.89, 1.363, -d - 0.526, 10.28, 2.789, 0.179, 0x55722a, types.panel)
  }
  g.rod(shell(-w, 1), shell(w, 1), 0.314, white, 5)
  const face = facade(g, ...local(w + 0.093, 0), angle - turn)
  for (const [u, w, h, col] of [
    [47.346, 8.112, 21.762, lime],
    [-19.155, 5.274, 20.208, 0x647785],
  ]) {
    face.box(u, h / 2, 1.77, w, h, 8.133, col, types.panel)
    face.box(u, h + 0.165, 1.77, w + 0.327, 0.328, 8.39, white)
    face.box(u - w * 0.181, h * 0.498, -2.371, w * 0.474, h * 0.94, 0.272, 0x304957, types.window)
    windowWall(g, glass, face, u - w * 0.181, 0.511, h - 0.452, -2.689, w * 0.507, 3, anthracite, 0x6894a4)
    for (let i = 1; i <= 6; i++) face.box(u - w * 0.181, i * pitch, -2.731, w * 0.52, 0.152, 0.084, silver)
    face.sign(352, u + w * 0.267, h - 2.626, -2.486, 1.697, 1.711)
    face.sign(365, u, 3.119, -2.845, w * 0.838, 0.636)
  }
  face.sign(322, 35.31, 14.12, -0.471, 4.341, 2.451)
  face.sign(353, 35.31, 11.25, -0.486, 8.991, 1.63)
  for (let i = -13; i <= 13; i++) {
    for (const j of [-4, -3, -2, -1, 1, 2, 3, 4])
      box(i * 3.066, 18.429, j * 11.746, 0.085, 0.022, 5.162, 0xe5dfb8)
  }
  g.foundation(start, x, z)
  glass?.foundation(clear, x, z)
}

// The long west elevation of the tan apartment tower appears immediately
// behind the scalloped roof from the north passenger drop-off.
export function tower(g: Batch, world: World) {
  const x = -5679.96,
    z = -6066.79,
    w = 14.996,
    d = 33.248,
    first = g.positions.length
  const { p, box } = facade(g, x, z, angle)
  const brick = 0xc4aa91,
    sand = 0xc3b7a6,
    frame = 0xc9c2af
  world.obstacle({
    p: [
      [-5666.5, -6033],
      [-5663.5, -6099.5],
      [-5680.5, -6100.5],
      [-5687.5, -6099],
      [-5693, -6093.5],
      [-5701, -6078.5],
      [-5694.5, -6066],
      [-5696.5, -6034.5],
    ],
    height: 56.26,
  })
  box(0, 26.69, 0, w * 2, 58.712, d * 2, brick, types.brick)
  box(0, 56.112, 0, w * 2 + 0.49, 0.421, d * 2 + 0.504, sand)
  box(-0.31, 58.309, 1.649, 18.29, 4.555, 19.336, 0x8a8074, types.panel)
  box(-0.31, 60.765, 1.649, 18.797, 0.45, 20.041, 0xb4aa9b)
  for (const side of sides) {
    const [a, , b] = p(w * side, 0, 0)
    const f = facade(g, a, b, angle - side * turn)
    for (let j = 0; j < 9; j++) {
      const u = (j - 4) * 6.771
      const v = j === 2 || j === 6 ? -1.122 : j === 4 ? -0.674 : -0.068
      f.box(u, 28.171, v + 0.14, 6.81, 55.414, 0.481, brick, types.brick)
      // Recesses in the long elevation read as uninterrupted brick
      // piers between the horizontal runs of bay windows.
      f.box(
        u - 3.203,
        28.1,
        v - 0.164,
        j % 2 === 0 ? 0.73 : 0.32,
        55.579,
        0.201,
        j % 2 === 0 ? brick : sand,
        types.brick,
      )
      for (let k = 1; k <= 18; k++) {
        const h = 0.933 + 2.93 * k
        const col = [0x748398, 0xa6a5a2, 0x98a6b4, 0x63758e, 0x8a99a9][(j * 3 + k) % 5]
        const z = v - 0.14
        g.quad(
          f.p(u - 3.018, h - 0.078, z),
          f.p(u + 3.235, h - 0.078, z),
          f.p(u + 3.235, h + 1.51, z),
          f.p(u - 3.018, h + 1.51, z),
          col,
          types.window,
          6.27,
          1.59,
        )
        f.box(u + 0.11, h - 0.082, z - 0.062, 6.33, 0.1, 0.183, frame)
        for (let jx = 0; jx < 4; jx++) {
          const item = (j * 13 + k * 7 + jx * 17) % 23
          if (item < 14) continue
          const height = item < 18 ? 0.53 : 1.28
          f.box(
            u - 2.27 + 1.548 * jx,
            h + 1.48 - height / 2,
            z - 0.027,
            1.418,
            height,
            0.043,
            item % 2 === 0 ? 0xc1b9a8 : 0xa9aaae,
          )
        }
        for (const a of [-1.482, 0.074, 1.626])
          f.box(u + a, h + 0.69, z - 0.036, 0.083, 1.551, 0.077, (j + k) % 3 ? frame : anthracite)
      }
    }
    for (let k = 1; k <= 18; k++) {
      const y = 0.927 + 2.93 * k
      box(1.137, y + 0.641, side * (d + 0.062), 16.75, 1.557, 0.112, 0x6a7b88, types.window)
      for (let j = -3; j <= 3; j++)
        box(j * 2.076 + 1.137, y + 0.641, side * (d + 0.171), 0.117, 1.55, 0.117, frame)
    }
  }
  g.foundation(first, x, z)
}
