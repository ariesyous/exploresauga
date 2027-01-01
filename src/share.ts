import type { City, Player, Point } from './world.ts'

export type Spot = {
  x: number
  z: number
  yaw: number
  pitch: number
  mode: number
  altitude: number
  onDeck: boolean
}
type Grid = Pick<City, 'origin' | 'rotation'>
const degrees = 180 / Math.PI
const round = (v: number, digits: number) => String(+v.toFixed(digits))

// Links carry ordinary latitude, longitude and compass heading, so an old
// link still lands in the right place if the game grid ever changes.
export function toMap(city: Grid, x: number, z: number): Point {
  const [lon, lat] = city.origin,
    c = Math.cos(city.rotation),
    s = Math.sin(city.rotation)
  return [lat + (x * s + z * c) / 111100, lon + (x * c - z * s) / 80767]
}
export function fromMap(city: Grid, latitude: number, longitude: number): Point {
  const [lon, lat] = city.origin,
    c = Math.cos(city.rotation),
    s = Math.sin(city.rotation)
  const north = (latitude - lat) * 111100,
    east = (longitude - lon) * 80767
  return [east * c + north * s, north * c - east * s]
}

/** The `at` parameter: latitude, longitude, heading, pitch, travel mode, height and deck. */
export function spotParam(city: Grid, p: Player) {
  const [lat, lon] = toMap(city, p.x, p.z)
  const yaw = p.flying || p.firstPerson ? p.yaw : p.facing
  const heading = (((yaw - city.rotation) * degrees) % 360) + 360
  return [
    round(lat, 6),
    round(lon, 6),
    round(heading % 360, 1),
    round(p.pitch * degrees, 1),
    p.mode,
    p.flying ? round(p.altitude, 0) : 0,
    p.bridge ? 1 : 0,
  ].join(',')
}

export function readSpot(city: Grid, value: string | null): Spot | undefined {
  if (!value) return
  const parts = value.split(',').map((v) => (v.trim() === '' ? NaN : Number(v)))
  const [lat, lon, heading = 0, pitch = 0, mode = 0, altitude = 0, deck = 0] = parts
  if (parts.length < 2 || parts.some((v) => !Number.isFinite(v))) return
  // Anything farther than this is outside Mississauga.
  if (Math.abs(lat - city.origin[1]) > 0.3 || Math.abs(lon - city.origin[0]) > 0.4) return
  const [x, z] = fromMap(city, lat, lon)
  const turn = heading / degrees + city.rotation
  return {
    x,
    z,
    yaw: Math.atan2(Math.sin(turn), Math.cos(turn)),
    pitch: Math.min(85, Math.max(-85, pitch)) / degrees,
    mode: Number.isInteger(mode) && mode >= 0 && mode <= 4 ? mode : 0,
    altitude: Math.min(320, Math.max(1.7, altitude)),
    onDeck: deck === 1,
  }
}

/** Use the phone's share sheet where there is one, and the clipboard elsewhere. */
export async function share(
  url: string,
  title: string,
): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  if (navigator.share && matchMedia('(pointer: coarse)').matches)
    try {
      await navigator.share({ url, title })
      return 'shared'
    } catch (error) {
      if ((error as Error).name === 'AbortError') return 'cancelled'
    }
  try {
    await navigator.clipboard.writeText(url)
    return 'copied'
  } catch {
    return 'failed'
  }
}
