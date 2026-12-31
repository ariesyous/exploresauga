import type { City, DeckPose } from './world.ts'

export type Pose = DeckPose & { yaw: number; pitch: number }
export type Photo = Pose & {
  id: string
  title: string
  landmark?: string
  /** Eye level above the ground for elevated reference photos, in metres. */
  flyHeight?: number
  /** Public sidewalk to use when a visitor leaves an aerial tour. */
  landing?: Pose
  year: number
  author: string
  source: number
  licence:
    | 'CC BY-SA 2.0'
    | 'CC BY-SA 3.0'
    | 'CC BY-SA 4.0'
    | 'CC BY 2.0'
    | 'CC BY 3.0'
    | 'CC BY 4.0'
    | 'CC0'
    | 'Public domain'
  fov: number
  aspect: number
}

// The walking arrivals are close enough to see the shop interiors and the
// bank. The street-photo cameras retain the original wider viewing angles.
export const frontageViews = [
  { id: '4033', title: '4033 Hurontario', x: 911.3, z: 110.7, yaw: 2.581, pitch: -0.202 },
  { id: '4033-front', title: 'Across Hurontario', x: 870.5, z: 68.4, yaw: 1.672, pitch: -0.233 },
  { id: 'retaining-wall', title: 'Retaining wall', x: 870.1, z: 94.5, yaw: -2.21, pitch: -0.05 },
]

export const mallArrivals = [
  { id: 'simons', title: 'Simons', x: 458.4, z: 597.8, yaw: -3.091, pitch: -0.223 },
  { id: 'rec-room', title: 'The Rec Room', x: 300, z: 572.8, yaw: -2.235, pitch: -0.174 },
  { id: 'entrance-8', title: 'Entrance 8', x: 505, z: 516, yaw: -1.98, pitch: -0.22 },
  { id: 'entrance-9', title: 'Entrance 9', x: 535.62, z: 467.29, yaw: -2.381, pitch: -0.205 },
  { id: 'p5-south', title: 'P5 south', x: 194.75, z: 331, yaw: -0.0064, pitch: -0.089 },
  { id: 'p5-north', title: 'P5 north', x: 191.33, z: 438, yaw: 3.13517, pitch: -0.086 },
]

// Matched by eye to a nearby clear point in the walkable model. FOV is
// vertical in radians. Source numbers are stable Wikimedia Commons page IDs.
export const photos: Photo[] = [
  {
    id: 'absolute',
    title: 'Absolute World',
    landmark: 'towers',
    x: 815,
    z: 24,
    yaw: 1.33,
    pitch: -0.477,
    fov: 1.235,
    aspect: 2 / 3,
    year: 2018,
    author: 'Sarbjit Bahga',
    source: 70346401,
    licence: 'CC BY-SA 4.0',
  },
  {
    id: 'courtyard',
    title: 'Absolute World courtyard',
    x: 997,
    z: 63,
    yaw: -1.65,
    pitch: -1.04,
    fov: 1.04,
    aspect: 0.75,
    year: 2015,
    author: 'E. Victor C.',
    source: 49419557,
    licence: 'CC BY-SA 4.0',
  },
  {
    id: 'hurontario',
    title: 'Hurontario at Absolute Ave',
    x: 907.6,
    z: 110,
    yaw: 0.018,
    pitch: -0.068,
    fov: 0.5,
    aspect: 1.5,
    year: 2024,
    author: 'Milan Suvajac',
    source: 156154768,
    licence: 'CC BY-SA 4.0',
  },
  {
    id: '4033',
    title: '4033 Hurontario · South corner',
    x: 901,
    z: 10,
    yaw: 1.014,
    pitch: -0.926,
    fov: 1.31,
    aspect: 2 / 3,
    year: 2012,
    author: 'Mykola Swarnyk',
    source: 38343210,
    licence: 'CC BY-SA 3.0',
  },
  {
    id: 'retaining-wall',
    title: 'Hurontario · 55 City Centre bank',
    x: 897.9,
    z: 109.1,
    yaw: -1.604,
    pitch: -0.082,
    fov: 0.46,
    aspect: 1.5,
    year: 2024,
    author: 'Milan Suvajac',
    source: 156154900,
    licence: 'CC BY-SA 4.0',
  },
  {
    id: 'burnhamthorpe',
    title: 'Hurontario at Burnhamthorpe',
    x: 891,
    z: -68,
    yaw: 0.043,
    pitch: -0.055,
    fov: 0.52,
    aspect: 1.5,
    year: 2024,
    author: 'Milan Suvajac',
    source: 156153571,
    licence: 'CC BY-SA 4.0',
  },
  {
    id: 'entrance-3',
    title: 'Square One · Entrance 3',
    landmark: 'mall',
    x: 304,
    z: 183,
    yaw: -0.03,
    pitch: -0.143,
    fov: 0.53,
    aspect: 1.5,
    year: 2018,
    author: 'Sarbjit Bahga',
    source: 70405417,
    licence: 'CC BY-SA 4.0',
  },
  {
    id: 'square-aerial',
    title: 'Square One · 2022 aerial',
    landmark: 'mall',
    x: 425.39,
    z: -262.6,
    yaw: 0.01245,
    pitch: 0.21857,
    flyHeight: 152.067,
    landing: { x: 304, z: 183, yaw: -0.03, pitch: -0.143 },
    fov: 0.85379,
    aspect: 4 / 3,
    year: 2022,
    author: 'Canmenwalker',
    source: 123113501,
    licence: 'CC BY 4.0',
  },
  {
    id: 'exchange',
    title: 'Exchange District',
    x: 201,
    z: 182,
    yaw: 2.29,
    pitch: -0.34,
    fov: 1.06,
    aspect: 2 / 3,
    year: 2026,
    author: 'Dillan Payne',
    source: 192435440,
    licence: 'CC BY-SA 4.0',
  },
  {
    id: 'square',
    title: 'Celebration Square',
    landmark: 'square',
    x: 1,
    z: 71,
    yaw: 3.225,
    pitch: -0.13,
    fov: 1.03,
    aspect: 1.5,
    year: 2026,
    author: 'Dillan Payne',
    source: 192435434,
    licence: 'CC BY-SA 4.0',
  },
  {
    id: 'civic',
    title: 'Mississauga Civic Centre',
    landmark: 'civic',
    x: 3,
    z: 100,
    yaw: -0.26,
    pitch: -0.247,
    fov: 1.05,
    aspect: 1.5,
    year: 2026,
    author: 'Dillan Payne',
    source: 192435432,
    licence: 'CC BY-SA 4.0',
  },
  {
    id: 'arts',
    title: 'Living Arts Centre',
    landmark: 'arts',
    x: 22,
    z: 315,
    yaw: 3.29,
    pitch: -0.157,
    fov: 1.09,
    aspect: 4 / 3,
    year: 2026,
    author: 'PenPineapplePinniped',
    source: 192080993,
    licence: 'CC0',
  },
  {
    id: 'entrance-4',
    title: 'Square One · Entrance 4',
    x: 131.1,
    z: 322.2,
    yaw: 0.36,
    pitch: -0.17,
    fov: 0.58,
    aspect: 1.5,
    year: 2025,
    author: 'Dillan Payne',
    source: 175121869,
    licence: 'CC BY-SA 4.0',
  },
  {
    id: 'food-district',
    title: 'The Food District',
    x: 103.5,
    z: 605.79,
    yaw: 1.9983,
    pitch: -0.0288,
    flyHeight: 4.82,
    landing: { x: 114.6, z: 563, yaw: 1.647, pitch: -0.065 },
    fov: 0.45667,
    aspect: 1.5,
    year: 2025,
    author: 'Dillan Payne',
    source: 175121881,
    licence: 'CC BY-SA 4.0',
  },
  {
    id: 'entrance-7',
    title: 'Square One · Entrance 7',
    x: 335,
    z: 563,
    yaw: 2.72,
    pitch: -0.18,
    fov: 0.82,
    aspect: 1.3333,
    year: 2021,
    author: 'Canmenwalker',
    source: 114118923,
    licence: 'CC BY 4.0',
  },
  {
    id: 'skybridge',
    title: 'Square One · Parking bridge',
    x: 526.39,
    z: 176.31,
    yaw: 0.1571,
    pitch: -0.01739,
    fov: 0.735,
    aspect: 1.5,
    year: 2026,
    author: 'Chicken4War',
    source: 203957546,
    licence: 'CC BY-SA 4.0',
  },
  {
    id: 'walmart',
    title: 'Square One · Walmart',
    x: 539.71,
    z: 257.431,
    yaw: 0.753,
    pitch: 0.00033,
    fov: 0.55328,
    aspect: 1.5062,
    year: 2026,
    author: 'Chicken4War',
    source: 203957548,
    licence: 'CC BY-SA 4.0',
  },
  {
    id: 'terminal',
    title: 'City Centre Transit Terminal',
    landmark: 'terminal',
    x: 304,
    z: 766,
    yaw: -2.984,
    pitch: -0.078,
    fov: 0.34,
    aspect: 2.5,
    year: 2008,
    author: 'Secondarywaltz',
    source: 5019311,
    licence: 'Public domain',
  },
  {
    id: 'concourse',
    title: 'City Centre · Fare hall',
    x: 293.4,
    z: 623.55,
    yaw: -2.97,
    pitch: -0.185,
    fov: 1.03,
    aspect: 1.3357,
    year: 2022,
    author: 'Transportfan70',
    source: 126769782,
    licence: 'CC0',
  },
  {
    id: 'sheridan',
    title: 'Sheridan College · Hazel McCallion Campus',
    landmark: 'sheridan',
    x: 106,
    z: 595,
    yaw: -2.235,
    pitch: -0.133,
    fov: 0.574,
    aspect: 1.5,
    year: 2025,
    author: 'Dillan Payne',
    source: 175121882,
    licence: 'CC BY-SA 4.0',
  },
  {
    id: 'kariya',
    title: 'Kariya Park',
    landmark: 'kariya',
    x: 473,
    z: -250,
    yaw: 0.196,
    pitch: -0.025,
    fov: 1.02,
    aspect: 4 / 3,
    year: 2022,
    author: 'Canmenwalker',
    source: 120982592,
    licence: 'CC BY 4.0',
  },
]

export function nearestPhoto({ x, z }: Pose, collection = photos) {
  const distance = (p: Photo) => Math.hypot(x - p.x, z - p.z)
  return collection.reduce((i, p, j) => (distance(p) < distance(collection[i]) ? j : i), 0)
}

// Invert the projection in scripts/map.mjs. This opens Maps only on request,
// using the virtual camera location and compass direction, never device GPS.
export function streetView(city: City, { x, z, yaw, pitch }: Pose) {
  const [lon, lat] = city.origin,
    c = Math.cos(city.rotation),
    s = Math.sin(city.rotation)
  const latitude = lat + (x * s + z * c) / 111100,
    longitude = lon + (x * c - z * s) / 80767
  const degrees = 180 / Math.PI
  const params = new URLSearchParams({
    api: '1',
    map_action: 'pano',
    viewpoint: latitude.toFixed(6) + ',' + longitude.toFixed(6),
    heading: (((((yaw - city.rotation) * degrees) % 360) + 360) % 360).toFixed(1),
    pitch: (-pitch * degrees).toFixed(1),
  })
  return 'https://www.google.com/maps/@?' + params
}
