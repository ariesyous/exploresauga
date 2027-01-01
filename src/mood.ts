// Time of day. Evening and night are blended into the daytime scene by
// city.frag, which also lights windows, street lamps and headlights.
export const moods = ['day', 'evening', 'night', 'live'] as const
export type Mood = (typeof moods)[number]
export const moodNames: Record<Mood, string> = {
  day: 'Day',
  evening: 'Evening',
  night: 'Night',
  live: 'Mississauga time',
}

// Height of the sun in degrees over City Centre, from the day of the year and
// the time in UTC. Accurate to about a degree, which is enough for dusk.
export function sunHeight(date: Date) {
  const rad = Math.PI / 180
  const days = date.getTime() / 86400000 - 10957.5 // From noon UTC on 1 January 2000.
  const mean = (357.529 + 0.98560028 * days) * rad
  const longitude = (280.459 + 0.98564736 * days + 1.915 * Math.sin(mean) + 0.02 * Math.sin(2 * mean)) * rad
  const tilt = 23.439 * rad
  const declination = Math.asin(Math.sin(tilt) * Math.sin(longitude))
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(longitude), Math.cos(longitude))
  const sidereal = (280.46062 + 360.98564737 * days - 79.645) * rad
  const latitude = 43.59 * rad
  return (
    Math.asin(
      Math.sin(latitude) * Math.sin(declination) +
        Math.cos(latitude) * Math.cos(declination) * Math.cos(sidereal - ascension),
    ) / rad
  )
}

/** How much evening colour and how much darkness to blend in, from 0 to 1. */
export function light(mood: Mood, date = new Date()): { dusk: number; night: number } {
  if (mood === 'evening') return { dusk: 1, night: 0 }
  if (mood === 'night') return { dusk: 0, night: 1 }
  if (mood === 'day') return { dusk: 0, night: 0 }
  const height = sunHeight(date)
  const night = Math.min(1, Math.max(0, (1 - height) / 8))
  return { dusk: Math.min(1, Math.max(0, (12 - height) / 9)) * (1 - night), night }
}
