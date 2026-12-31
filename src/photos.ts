import type { City } from './world.ts'

export type Pose = { x: number; z: number; yaw: number; pitch: number }
type Photo = Pose & {
  id: string
  title: string
  landmark?: string
  year: number
  author: string
  source: number
  licence: 'CC BY-SA 4.0' | 'CC BY 4.0' | 'CC0'
  fov: number
  aspect: number
}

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
    fov: 0.77,
    aspect: 1.5,
    year: 2018,
    author: 'Sarbjit Bahga',
    source: 70405417,
    licence: 'CC BY-SA 4.0',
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

export function nearestPhoto({ x, z }: Pose) {
  const distance = (p: Photo) => Math.hypot(x - p.x, z - p.z)
  return photos.reduce((i, p, j) => (distance(p) < distance(photos[i]) ? j : i), 0)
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
