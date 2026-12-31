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

export interface Neighbourhood {
  id: string
  name: string
  x: number
  z: number
  yaw: number
  pitch: number
  fact: string
  skip?: number[]
  onDeck?: boolean
  deckName?: string
  custom?: Set<number>
  build(g: Batch, world: World, glazing?: Batch): void
}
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

export const neighbourhoods: Neighbourhood[] = [
  {
    id: 'port',
    name: 'Port Credit Lighthouse',
    x: -183.6,
    z: -6126.6,
    yaw: -2.405,
    pitch: -0.37,
    fact: 'This red and white replica stands beside the Credit River where Lakeshore Road crosses the harbour.',
    skip: [116622331],
    custom: portBuildings,
    build: portWaterfront,
  },
  {
    id: 'credit-village',
    name: 'Credit Village Marina',
    x: -106.18,
    z: -6172,
    yaw: 3.095,
    pitch: -0.1,
    onDeck: true,
    fact: 'This pier runs south from the foot of Stavebank Road. The Waterfront Trail crosses the Credit River just north of the docks.',
    build() {}, // The pier has its own walkable deck in port-bridges.ts.
  },
  {
    id: 'port-marina',
    name: 'Port Credit Harbour Marina',
    x: 1.45,
    z: -6591.2,
    yaw: 2.35,
    pitch: -0.04,
    fact: 'The freighter Ridgetown, launched as William E. Corey, was sunk in 1974 to shelter Port Credit Harbour.',
    custom: marinaBuildings,
    build: portMarina,
  },
  {
    id: 'starch',
    name: 'St. Lawrence Starch',
    x: 505.6,
    z: -6104.16,
    yaw: 2.04,
    pitch: -0.216,
    fact: 'The red-brick administration building on Lakeshore Road East survives from the St. Lawrence Starch works opposite Hurontario Street.',
    custom: lakeshoreBuildings,
    build: lakeshore,
  },
  {
    id: 'port-library',
    name: 'Port Credit Library',
    x: -44,
    z: -6088,
    yaw: -0.66,
    pitch: -0.09,
    fact: 'Port Credit Library sits just north of Lakeshore Road at the southern end of Memorial Park. The bandshell is closer to the river.',
    custom: portLibraryBuildings,
    build: portLibrary,
  },
  {
    id: 'port-arena',
    name: 'Port Credit Memorial Arena',
    x: -93,
    z: -5870,
    yaw: 0.67,
    pitch: -0.2,
    fact: 'The barrel roof spans the ice surface. Beyond the arena, Memorial Park runs down the east bank of the Credit River.',
    custom: portParkBuildings,
    build: portPark,
  },
  {
    id: 'port-go',
    name: 'Port Credit GO Station',
    x: 253.8,
    z: -5744.4,
    yaw: 0.94,
    pitch: -0.03,
    fact: 'The Lakeshore West platforms sit above the station bus loop, east of the Credit River.',
    custom: portGoBuildings,
    build: portGo,
  },
  {
    id: 'streetsville',
    name: 'Streetsville Village Square',
    x: -4287.8,
    z: 3775.54,
    yaw: 0.52,
    pitch: -0.155,
    fact: 'The clock stands at Queen Street. Across the square, the cenotaph marks the Church Street end of Main Street.',
    skip: [1356238242, 42379548],
    custom: streetsvilleBuildings,
    build: streetsville,
  },
  {
    id: 'streetsville-go',
    name: 'Streetsville GO Station',
    x: -4475.17,
    z: 3112.86,
    yaw: -0.371,
    pitch: -0.04,
    fact: 'The Milton line stops on the island platform beside Old Station Road. The original Credit Valley Railway station is farther north on William Street.',
    custom: streetsvilleGoBuildings,
    build: streetsvilleGo,
  },
  {
    id: 'vic-johnston',
    name: 'Vic Johnston Community Centre',
    x: -4208.31,
    z: 3398.29,
    yaw: 1.996,
    pitch: -0.103,
    fact: 'The arena and the outdoor pool stand side by side at Streetsville Memorial Park, on the west bank of the Credit River.',
    custom: vicJohnstonBuildings,
    build: vicJohnston,
  },
  {
    id: 'streetsville-church',
    name: 'St. Andrew’s Presbyterian Church',
    x: -4328.45,
    z: 3414.08,
    yaw: 0.968,
    pitch: -0.326,
    fact: 'St. Andrew’s spire overlooks Queen Street South. The churchyard stretches back toward the Credit River.',
    custom: stAndrewBuildings,
    build: stAndrew,
  },
  {
    id: 'credit-valley-station',
    name: 'Credit Valley Railway Station',
    x: -4362.3,
    z: 4391.05,
    yaw: -0.363,
    pitch: -0.196,
    fact: 'The former Streetsville station now stands at 78 William Street, a short walk from the tracks.',
    custom: heritageStationBuildings,
    build: heritageStation,
  },
  {
    id: 'erin',
    name: 'Erin Mills Town Centre',
    x: -6012.2,
    z: 2094.8,
    yaw: -1.594,
    pitch: -0.156,
    fact: 'The glass sphere stands where the clock tower once rose. Fly up to follow the four skylights into the central court.',
    custom: erinMillsBuildings,
    build: erinMills,
  },
  {
    id: 'erin-terminal',
    name: 'Erin Mills Town Centre Bus Terminal',
    x: -5921,
    z: 2136,
    yaw: 0.512,
    pitch: -0.085,
    fact: 'The MiWay platforms are east of the shopping centre between the ring road and Erin Mills Parkway.',
    custom: parkwayBuildings,
    build(g, world, glass) {
      erinTerminal(g, world, glass)
      parkwayPlace(g, world)
    },
  },
  {
    id: 'credit-valley',
    name: 'Credit Valley Hospital',
    x: -5688.5,
    z: 1598.5,
    yaw: 2.698,
    pitch: -0.079,
    fact: 'The hospital campus overlooks the Sawmill Creek valley. The emergency entrance is on the north side of the main complex.',
    custom: creditValleyBuildings,
    build: creditValley,
  },
  {
    id: 'survivors',
    name: 'Cancer Survivors Park',
    x: -5758.16,
    z: 1359.73,
    yaw: 0.972,
    pitch: -0.047,
    fact: 'Sculptures and paths line the Richard and Annette Bloch Cancer Survivors Park on the Credit Valley Hospital grounds.',
    build: survivorsPark,
  },
  {
    id: 'pearson',
    name: 'Pearson Control Tower',
    x: 8054.88,
    z: 5450.1,
    yaw: -0.39,
    pitch: -0.277,
    fact: 'Pearson’s air traffic controllers look across five runways from the glazed cab above the airfield.',
    custom: pearsonTowerBuildings,
    build: pearsonTower,
  },
  {
    id: 'pearson-arrivals',
    name: 'Pearson Terminal 1',
    x: 9495.99,
    z: 4946.48,
    yaw: 2.401,
    pitch: -0.081,
    onDeck: true,
    deckName: 'Terminal 1 Arrivals',
    fact: 'The arrivals curb runs between two roadway levels. Look up toward the departures viaduct and the pedestrian bridges to the garage.',
    custom: pearsonBuildings,
    build: pearsonOne,
  },
  {
    id: 'pearson-three',
    name: 'Pearson Terminal 3',
    x: 9455.088,
    z: 5683.652,
    yaw: -0.625,
    pitch: -0.113,
    fact: 'Ground transport runs beneath the departures deck. The Terminal Link train connects the terminals with Viscount station.',
    custom: pearsonBuildings,
    build: pearsonThree,
  },
  {
    id: 'malton',
    name: 'Malton Flight Garden',
    x: 10867,
    z: 8462.9,
    yaw: 2.8,
    pitch: -0.095,
    fact: 'The CF-100 Canuck and the replica Avro Arrow at Paul Coffey Park recall the aircraft built in Malton.',
    build: malton,
  },
  {
    id: 'malton-go',
    name: 'Malton GO Station',
    x: 10066.02,
    z: 8325.73,
    yaw: 3.138,
    pitch: -0.061,
    custom: maltonBuildings,
    build: maltonStation,
    fact: 'The red-brick ticket office and curved glass entrance face the parking lot. Kitchener line trains and VIA Rail share the three platforms.',
  },
  {
    id: 'westwood',
    name: 'Westwood Square',
    x: 11220.5,
    z: 9310.82,
    yaw: 1.43,
    pitch: -0.144,
    custom: westwoodBuildings,
    build: westwood,
    fact: 'The signed tower marks a main entrance to Westwood Square, east of Goreway Drive.',
  },
  {
    id: 'westwood-south',
    name: 'Westwood Square · South',
    x: 11284.212,
    z: 9149.827,
    yaw: 1.53927,
    pitch: -0.06034,
    // Both entrances share the mall model and the same street tile.
    build: () => {},
    fact: 'The stores at the south end of Westwood Square face the car park near Morning Star Drive.',
  },
  {
    id: 'westwood-terminal',
    name: 'Westwood Mall Terminal',
    x: 11311.75,
    z: 9626.23,
    yaw: -1.31,
    pitch: -0.041,
    build: westwoodTerminal,
    fact: 'MiWay and Brampton Transit meet at the bus platforms along the north side of the shopping centre.',
  },
  {
    id: 'old-malton',
    name: 'Old Malton',
    x: 9621,
    z: 8914.25,
    yaw: 2.82,
    pitch: -0.126,
    custom: oldMaltonBuildings,
    build: oldMalton,
    fact: 'The historic village of Malton grew beside the railway on the west side of Airport Road.',
  },
  {
    id: 'meadowvale',
    name: 'Meadowvale Community Centre',
    x: -6235.6,
    z: 6779.4,
    yaw: -3.024,
    pitch: -0.145,
    fact: 'The library and community centre share a colourful façade. Lake Aquitaine and its trail lie on the opposite side.',
    skip: [32936746],
    custom: meadowvaleCentreBuildings,
    build: meadowvaleCentre,
  },
  {
    id: 'meadowvale-town',
    name: 'Meadowvale Town Centre',
    x: -6645.9,
    z: 6813.86,
    yaw: 1.703,
    pitch: -0.15,
    fact: 'Meadowvale Town Centre has two entrances facing the shops and parking lots. The third opens onto the MiWay bus loop.',
    custom: meadowvaleTownBuildings,
    build: meadowvaleTown,
  },
  {
    id: 'meadowvale-terminal',
    name: 'Meadowvale Town Centre Bus Terminal',
    x: -6510.91,
    z: 6768.92,
    yaw: -0.566,
    pitch: -0.093,
    fact: 'The MiWay loop wraps around the east side of the shopping centre, between the mall and Glen Erin Drive.',
    build() {},
  },
  {
    id: 'meadowvale-go',
    name: 'Meadowvale GO Station',
    x: -5136.5,
    z: 7510.6,
    yaw: 1.27,
    pitch: -0.073,
    fact: 'The Milton line passes the water tower and the bus loop at Meadowvale GO, near the junction of Derry and Argentia roads.',
    custom: meadowvaleGoBuildings,
    build: meadowvaleGo,
  },
  {
    id: 'lake-aquitaine',
    name: 'Lake Aquitaine Park',
    x: -5906.3,
    z: 6672.49,
    yaw: -0.084,
    pitch: -0.047,
    fact: 'A walking and cycling trail circles the lake. The boardwalk and fishing lookout sit on the west bank near the community centre.',
    custom: aquitaineBuildings,
    build: aquitaine,
  },
  {
    id: 'clarkson-go',
    name: 'Clarkson GO Station',
    x: -5813.47,
    z: -5941.69,
    yaw: 2.063,
    pitch: -0.046,
    custom: clarksonBuildings,
    build: clarksonStation,
    fact: 'Two triangular ticket pavilions face opposite sides of the railway. Three Lakeshore West platforms span Sheridan Creek, with the bus loop and parking garage to the south.',
  },
  {
    id: 'utm',
    name: 'University of Toronto Mississauga',
    x: -4417.063,
    z: -1763.765,
    yaw: 1.43,
    pitch: -0.227,
    build: utmCampus,
    custom: utmBuildings,
    fact: 'The lattice canopy faces Inner Circle. Follow Five Minute Walk to the Student Centre and North Field, or take Outer Circle to the linked P8 and P4 parking decks.',
  },
  {
    id: 'utm-wilson',
    name: 'Wilson Pond Bridge',
    x: -4111.49,
    z: -1006.03,
    yaw: -0.946,
    pitch: 0.095,
    build: wilsonPond,
    fact: 'A short stone arch crosses the woodland pond east of Principal’s Road, near Lislehurst.',
  },
  {
    id: 'erindale-park',
    name: 'Erindale Park',
    x: -4054.13,
    z: -2178.18,
    yaw: -0.196,
    pitch: -0.046,
    onDeck: true,
    deckName: 'Culham Trail',
    build: erindalePark,
    custom: parkBuildings,
    fact: 'Cross the Credit River on the steel truss to reach Picnic Area E. The park has five picnic areas and a playground along the Dundas Street side.',
  },
  {
    id: 'culham',
    name: 'David Culham Trail',
    x: -3804.4,
    z: -1653.7,
    yaw: -0.401,
    pitch: -0.024,
    build: culhamTrail,
    fact: 'Follow the east bank north to walk beneath Burnhamthorpe Road. The continuous route from Erindale Park to Riverwood crosses four small spans.',
  },
  {
    id: 'erindale-go',
    name: 'Erindale GO Station',
    x: -3118.689,
    z: 138.395,
    yaw: 2.7514,
    pitch: -0.101,
    build: erindaleGO,
    custom: erindaleBuildings,
    fact: 'The enclosed transfer bridge links the garage to the island platform on the Milton line. Look for Ernest Daetwyler’s luggage sculpture, The Messenger Project, in the south courtyard.',
  },
  {
    id: 'bradley',
    name: 'Bradley Museum',
    x: -4706.7,
    z: -7492.45,
    yaw: 1.699,
    pitch: -0.063,
    fact: 'The museum grounds in Clarkson bring together the Bradley House, the Anchorage and a restored log cabin.',
    custom: bradleyBuildings,
    build: bradley,
  },
  {
    id: 'rattray',
    name: 'Rattray Marsh',
    x: -3916.25,
    z: -7341.25,
    yaw: 3.23225,
    pitch: 0.032,
    onDeck: true,
    deckName: 'Knoll Trail',
    fact: 'The Knoll Trail boardwalk crosses the wooded slope above Sheridan Creek. Follow the wooden deck on foot toward the lakeshore marsh.',
    build: rattray,
  },
  {
    id: 'rattray-east',
    name: 'Rattray Marsh east boardwalk',
    x: -3675.4,
    z: -7388.9,
    yaw: 2.2702,
    pitch: 0.042,
    onDeck: true,
    deckName: 'Rattray Marsh east boardwalk',
    fact: 'This section of the Waterfront Trail follows the east side of the marsh. Look through the trees toward the barrier beach separating the wetland from Lake Ontario.',
    build() {},
  },
  {
    id: 'jack-darling',
    name: 'Jack Darling Memorial Park',
    x: -3048.5,
    z: -6989.5,
    yaw: 3.184,
    pitch: -0.045,
    fact: 'The park sits between Lorne Park and Lake Ontario. Follow the shoreline west toward the boardwalks of Rattray Marsh.',
    custom: jackDarlingBuildings,
    build: jackDarling,
  },
  {
    id: 'jack-darling-west',
    name: 'Jack Darling west beach',
    x: -3154.8,
    z: -7094,
    yaw: 0.66,
    pitch: 0.035,
    fact: 'The Waterfront Trail runs just inland from the west beach, linking the picnic lawns and the wooded path to Rattray Marsh.',
    build() {},
  },
  {
    id: 'marina',
    name: 'Lakefront Promenade Marina',
    x: 2789.77,
    z: -6698.23,
    yaw: -0.138,
    pitch: -0.18,
    fact: 'Three long floating docks lead out from the municipal marina. The footbridge on the east side crosses the creek to the Douglas Kennedy Headland.',
    custom: lakeviewBuildings,
    build: lakeview,
  },
  {
    id: 'lakeview-yacht-club',
    name: 'Port Credit Yacht Club',
    x: 2550.9,
    z: -6877.3,
    yaw: -0.328,
    pitch: -0.157,
    fact: 'The yacht club faces south across the marina. The municipal marina is on the far side of the basin, east of the clubhouse.',
    build: () => {},
  },
  {
    id: 'lakeview-park',
    name: 'Lakefront Promenade Park',
    x: 2954.63,
    z: -6646.3,
    yaw: -2.12,
    pitch: -0.043,
    fact: 'From the Douglas Kennedy Headland, cross the footbridge to reach the marina and the Waterfront Trail.',
    build: () => {},
  },
  {
    id: 'lakeview-pier',
    name: 'Lakeview pier',
    x: 2476.14,
    z: -7024.12,
    yaw: 0.558,
    pitch: -0.032,
    fact: 'The protected docks lie inside the stone breakwater. Look back across the water to the Port Credit Yacht Club.',
    build: lakeviewPier,
  },
  {
    id: 'jim-tovey',
    name: 'Jim Tovey Lakeview Conservation Area',
    x: 3886.6,
    z: -7199.7,
    yaw: 1.606,
    pitch: -0.024,
    fact: 'The Waterfront Trail crosses Serson Creek on a steel truss bridge. Beyond the bridge, Kingfisher Way turns inland over the coastal wetland.',
    build: sersonMouth,
  },
  {
    id: 'kingfisher',
    name: 'Kingfisher Way boardwalk',
    x: 3955.66,
    z: -7179.86,
    yaw: 0.378,
    pitch: 0.014,
    fact: 'Walk along the timber boardwalk to the viewing platform. Restored wetlands flank Serson Creek as it reaches Lake Ontario.',
    build: () => {},
  },
  {
    id: 'paramount',
    name: 'Paramount Fine Foods Centre',
    x: 3181.2,
    z: 3941.8,
    yaw: -2.35,
    pitch: -0.138,
    fact: 'The arena on Rose Cherry Place opened in 1998 as the Hershey Centre. Three community rinks adjoin the main bowl.',
    skip: [34204859],
    build: paramount,
  },
  {
    id: 'arms',
    name: 'Small Arms Inspection Building',
    x: 4540.7,
    z: -5865.9,
    yaw: -2.81,
    pitch: -0.082,
    fact: 'This former wartime inspection building on Lakeshore Road East now hosts exhibitions, markets and community events.',
    custom: armsBuildings,
    build: smallArms,
  },
  {
    id: 'arms-gallery',
    name: 'Small Arms gallery',
    x: 4552.43,
    z: -5918.02,
    yaw: -2.582,
    pitch: -0.025,
    fact: 'Follow the blue doors from the side courtyard into the exhibition hall. The sawtooth roof brings daylight onto the factory floor.',
    build: () => {},
  },
  {
    id: 'arsenal-lands',
    name: 'Arsenal Lands',
    x: 4818,
    z: -6057,
    yaw: 0.21,
    pitch: -0.45,
    fact: 'The water tower is one of the surviving structures from the Small Arms factory that once occupied these grounds.',
    build: arsenalLands,
  },
  {
    id: 'cooksville',
    name: 'Cooksville GO Station',
    x: 574.5,
    z: -1585.5,
    yaw: -0.507,
    pitch: -0.264,
    fact: 'The Milton line runs above Hurontario Street. A footbridge connects Cooksville’s station building and six-storey parking garage to the rail platforms.',
    custom: cooksvilleBuildings,
    build: cooksville,
  },
  {
    id: 'five-and-ten',
    name: 'Five and Ten',
    x: 729.4,
    z: -2175.8,
    yaw: 0.345,
    pitch: -0.102,
    fact: 'Dundas Street and Hurontario Street meet in Cooksville. Their old highway numbers, 5 and 10, gave this intersection its nickname.',
    custom: fivepointsBuildings,
    build: fivepoints,
  },
]
