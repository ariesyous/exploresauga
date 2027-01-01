import { utmCampus, utmBuildings } from './utm.ts'
import { erindalePark, culhamTrail, wilsonPond, parkBuildings } from './utm-park.ts'
import { erindaleGO, erindaleBuildings } from './utm-go.ts'
import { rattray, jackDarling, jackDarlingBuildings } from './rattray.ts'
import { bradley, bradleyBuildings } from './rattray-bradley.ts'
import { sersonMouth } from './tovey.ts'
import { lakeview, lakeviewPier, lakeviewBuildings } from './lakeview.ts'
import { smallArms, armsBuildings, arsenalLands } from './small-arms.ts'
import { clarksonStation, clarksonBuildings } from './clarkson-go.ts'
import { malton } from './malton.ts'
import { maltonStation, maltonBuildings } from './malton-go.ts'
import { westwood, westwoodBuildings, westwoodTerminal } from './westwood.ts'
import { oldMalton, oldMaltonBuildings } from './old-malton.ts'
import { parkwayBuildings, parkwayPlace } from './erin-condos.ts'
import {
  erinMills,
  erinMillsBuildings,
  erinTerminal,
  creditValley,
  creditValleyBuildings,
  survivorsPark,
} from './erin-mills.ts'
import { pearsonTower, pearsonTowerBuildings } from './pearson-tower.ts'
import { pearsonBuildings, pearsonOne, pearsonThree } from './pearson-terminals.ts'
import { meadowvaleTown, meadowvaleTownBuildings } from './meadowvale-town.ts'
import {
  meadowvaleGo,
  meadowvaleGoBuildings,
  meadowvaleCentre,
  meadowvaleCentreBuildings,
  aquitaine,
  aquitaineBuildings,
} from './meadowvale-go.ts'
import { streetsville, streetsvilleBuildings } from './streetsville.ts'
import {
  streetsvilleGo,
  streetsvilleGoBuildings,
  vicJohnston,
  vicJohnstonBuildings,
  stAndrew,
  stAndrewBuildings,
  heritageStation,
  heritageStationBuildings,
} from './streetsville-go.ts'
import {
  portGo,
  portGoBuildings,
  portPark,
  portParkBuildings,
  portLibrary,
  portLibraryBuildings,
} from './port-go.ts'
import { lakeshore, lakeshoreBuildings } from './lakeshore.ts'
import { portMarina, portWaterfront, portBuildings, marinaBuildings } from './port-waterfront.ts'
import { cooksville, cooksvilleBuildings } from './cooksville.ts'
import { fivepoints, fivepointsBuildings } from './fivepoints.ts'
import { facade, silver } from './architecture.ts'
import { type Batch, types } from './geometry.ts'
import { flag, lamp, planter } from './props.ts'
import type { World } from './world.ts'
import { plans } from './neighbourhood-plans.ts'
import { sites, type Place } from './sites.ts'

export interface Model {
  skip?: number[]
  custom?: Set<number>
  build?(g: Batch, world: World, glazing?: Batch): void
}
export type Neighbourhood = Place & Model
const sides = [-1, 1],
  white = 0xf8f6ef,
  slate = 0x4e5156,
  stone = 0xd4cfc2,
  iron = 0x283038
const halfPi = Math.PI / 2

// Keep collision, cladding and site plans on the same OpenStreetMap rings.
function outline(world: World, id: number, height: number, minHeight?: number) {
  world.obstacle({ p: plans[id], height, minHeight })
}
function building(g: Batch, world: World, id: number, height: number, color: number, finish = types.panel) {
  outline(world, id, height)
  const shape = { p: plans[id] }
  g.polygon(shape, height, color, finish, 0, 0xabaeac)
  g.polygon(shape, height + 0.32, stone, types.concrete, height - 0.25, 0xb8b9b6)
}
function doors(g: Batch, x: number, z: number, yaw: number, count: number) {
  const f = facade(g, x, z, yaw)
  for (let i = 0; i < count; i++) {
    const u = (i - (count - 1) / 2) * 2.47
    f.box(u, 1.37, 0, 2.41, 2.74, 0.18, iron)
    for (const s of sides) {
      f.box(u + s * 0.584, 1.44, -0.1, 1.045, 2.36, 0.09, 0x53737d, types.mirror)
      f.box(u + s * 0.11, 1.17, -0.204, 0.055, 0.52, 0.11, silver)
      f.box(u + s * 0.584, 0.92, -0.158, 1.04, 0.059, 0.025, silver)
    }
  }
}
function paramount(g: Batch, world: World) {
  const first = g.positions.length
  building(g, world, 34204859, 7.15, 0xb89972, types.brick)
  const yaw = 0.083
  const rink = facade(g, 3091.4, 3899.72, yaw)
  // Shallow barrel vault over the spectator bowl. The three smaller rinks sit at an angle to it.
  const arch = (v: number) => 14.45 - 4.62 * (v / 34) ** 2
  for (let j = 0; j < 16; j++) {
    const a = -34 + j * 4.25,
      b = a + 4.25
    const p = (s: number, v: number) => rink.p(47 * s, arch(v), v)
    g.quad(p(-1, a), p(1, a), p(1, b), p(-1, b), 0xb8baba)
    for (const s of sides) {
      g.quad(
        p(s, a),
        p(s, b),
        rink.p(s * 47, 7.35, b),
        rink.p(s * 47, 7.35, a),
        0xbec1bf,
        types.panel,
        4.25,
        6,
      )
      g.rod(p(s, a), p(s, b), 0.15, white, 6)
      if (j % 2 === 0) g.rod(rink.p(s * 47, 7.41, a), p(s, a), 0.18, stone, 6)
    }
    g.rod(p(-1, a), p(1, a), 0.063, silver, 5)
  }
  for (const s of sides) {
    rink.box(0, 8.54, 34 * s, 94.25, 2.92, 0.4, 0xbfc2c2, types.panel)
    rink.box(0, 9.96, 34 * s, 94.44, 0.32, 0.67, white)
    rink.box(0, 6.84, 34 * s, 94.44, 0.38, 0.64, stone)
    for (let i = -6; i <= 6; i++) rink.box(i * 7.16, 4.07, 34 * s, 0.43, 7.7, 0.9, stone)
  }
  const practice = facade(g, 3029.2, 3818.3, 0.226)
  practice.box(0, 8.4, 0, 76.8, 2.04, 94, 0xc4bdb0, types.panel)
  for (let i = -1; i <= 1; i++) {
    practice.box(0, 9.5, i * 31, 77, 0.34, 30.52, 0xb3b6b7)
    for (let j = -2; j <= 2; j++) practice.box(j * 13.1, 10.04, i * 31, 3.63, 0.96, 2.17, 0x8b8d8e)
  }
  const entry = facade(g, 3158.69, 3895.2, -halfPi + yaw)
  entry.box(0, 3.84, 0, 29.55, 7.68, 1.04, 0x65909b, types.curtain)
  entry.box(0, 5.49, -2.14, 32.3, 0.63, 6.41, silver)
  entry.box(0, 5.13, -5.01, 31.84, 0.29, 0.32, iron)
  for (let i = -3; i <= 3; i++) entry.box(i * 4.84, 2.58, -4.42, 0.28, 5.16, 0.28, white)
  doors(g, 3159.26, 3895.15, -halfPi + yaw, 7)
  const north = facade(g, 3152.8, 3918.18, -2.37)
  north.box(0, 5.41, 2.96, 21.3, 10.82, 7.61, 0xd1be9b, types.panel)
  north.box(0, 3.54, -0.91, 20.42, 3.87, 0.35, 0x6f8589, types.curtain)
  north.box(0, 5.94, -1.77, 21.51, 0.48, 2.71, white)
  north.box(0, 10.42, -1.09, 19.95, 3.98, 0.87, iron)
  north.sign(64, 0, 10.62, -1.73, 19.62, 3.35)
  world.block(3091, 3900, 92, 66, 14.46)
  g.foundation(first, 3091, 3899)
  for (let i = -4; i <= 4; i++) entry.box(i * 3, 0.54, -8.5, 0.19, 1.08, 0.19, slate)
  for (const [x, z] of [
    [3173, 3882],
    [3175, 3914],
    [3144, 3940],
    [3117, 3940],
  ])
    lamp(g, x, z, 6.2)
  flag(g, 3167.4, 3924.3, 10, 0.86)
  planter(g, 3166, 3920, 2, 4.4, 37)
  planter(g, 3165, 3878, 2, 4.4, 329)
}

// Places without an entry share the model of a neighbour on the same tile,
// or stand on a deck described with the bridges.
const models: Record<string, Model> = {
  port: {
    skip: [116622331],
    custom: portBuildings,
    build: portWaterfront,
  },
  'port-marina': {
    custom: marinaBuildings,
    build: portMarina,
  },
  starch: {
    custom: lakeshoreBuildings,
    build: lakeshore,
  },
  'port-library': {
    custom: portLibraryBuildings,
    build: portLibrary,
  },
  'port-arena': {
    custom: portParkBuildings,
    build: portPark,
  },
  'port-go': {
    custom: portGoBuildings,
    build: portGo,
  },
  streetsville: {
    skip: [1356238242, 42379548],
    custom: streetsvilleBuildings,
    build: streetsville,
  },
  'streetsville-go': {
    custom: streetsvilleGoBuildings,
    build: streetsvilleGo,
  },
  'vic-johnston': {
    custom: vicJohnstonBuildings,
    build: vicJohnston,
  },
  'streetsville-church': {
    custom: stAndrewBuildings,
    build: stAndrew,
  },
  'credit-valley-station': {
    custom: heritageStationBuildings,
    build: heritageStation,
  },
  erin: {
    custom: erinMillsBuildings,
    build: erinMills,
  },
  'erin-terminal': {
    custom: parkwayBuildings,
    build(g, world, glass) {
      erinTerminal(g, world, glass)
      parkwayPlace(g, world)
    },
  },
  'credit-valley': {
    custom: creditValleyBuildings,
    build: creditValley,
  },
  survivors: {
    build: survivorsPark,
  },
  pearson: {
    custom: pearsonTowerBuildings,
    build: pearsonTower,
  },
  'pearson-arrivals': {
    custom: pearsonBuildings,
    build: pearsonOne,
  },
  'pearson-three': {
    custom: pearsonBuildings,
    build: pearsonThree,
  },
  malton: {
    build: malton,
  },
  'malton-go': {
    custom: maltonBuildings,
    build: maltonStation,
  },
  westwood: {
    custom: westwoodBuildings,
    build: westwood,
  },
  'westwood-terminal': {
    build: westwoodTerminal,
  },
  'old-malton': {
    custom: oldMaltonBuildings,
    build: oldMalton,
  },
  meadowvale: {
    skip: [32936746],
    custom: meadowvaleCentreBuildings,
    build: meadowvaleCentre,
  },
  'meadowvale-town': {
    custom: meadowvaleTownBuildings,
    build: meadowvaleTown,
  },
  'meadowvale-go': {
    custom: meadowvaleGoBuildings,
    build: meadowvaleGo,
  },
  'lake-aquitaine': {
    custom: aquitaineBuildings,
    build: aquitaine,
  },
  'clarkson-go': {
    custom: clarksonBuildings,
    build: clarksonStation,
  },
  utm: {
    build: utmCampus,
    custom: utmBuildings,
  },
  'utm-wilson': {
    build: wilsonPond,
  },
  'erindale-park': {
    build: erindalePark,
    custom: parkBuildings,
  },
  culham: {
    build: culhamTrail,
  },
  'erindale-go': {
    build: erindaleGO,
    custom: erindaleBuildings,
  },
  bradley: {
    custom: bradleyBuildings,
    build: bradley,
  },
  rattray: {
    build: rattray,
  },
  'jack-darling': {
    custom: jackDarlingBuildings,
    build: jackDarling,
  },
  marina: {
    custom: lakeviewBuildings,
    build: lakeview,
  },
  'lakeview-pier': {
    build: lakeviewPier,
  },
  'jim-tovey': {
    build: sersonMouth,
  },
  paramount: {
    skip: [34204859],
    build: paramount,
  },
  arms: {
    custom: armsBuildings,
    build: smallArms,
  },
  'arsenal-lands': {
    build: arsenalLands,
  },
  cooksville: {
    custom: cooksvilleBuildings,
    build: cooksville,
  },
  'five-and-ten': {
    custom: fivepointsBuildings,
    build: fivepoints,
  },
}

export const neighbourhoods: Neighbourhood[] = sites.map((site) => ({ ...site, ...models[site.id] }))
