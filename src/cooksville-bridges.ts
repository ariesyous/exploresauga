import type { Bridge } from './bridges.ts'

// Centres follow the OSM spans. Include both footways, with the wider verge
// on Kirwin's east side. Deck elevations are from NRCan's 1 m surface model.
export function cooksvilleBridges(Span: typeof Bridge) {
  return [
    new Span('Mississauga Valley Boulevard', 1383.75, -1319.5, Math.atan2(28.5, -4), 16, 29, 32, 117.2),
    new Span('Kirwin Avenue', 1233.5, -1884.5, Math.atan2(1, 23), 29, 23, 32, 113.18),
  ]
}
