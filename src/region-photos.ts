import { sites } from './district.ts'
import { pearsonTerminalPhotos } from './pearson-photos.ts'
import { meadowvalePhotos } from './meadowvale-photos.ts'
import { streetsvillePhotos } from './streetsville-photos.ts'
import { streetsGoPhotos } from './streetsville-go-photos.ts'
import { portPhotos } from './port-photos.ts'
import { cooksvillePhotos } from './cooksville-photos.ts'
import type { Photo } from './photos.ts'

// Each group stays within one neighbourhood so nearby tiles can stream
// while the viewer changes angles without moving the parked player.
export const localTours: Photo[][] = [
  cooksvillePhotos,
  portPhotos,
  [...streetsvillePhotos, ...streetsGoPhotos],
  meadowvalePhotos,
  pearsonTerminalPhotos,
]
export const localPhotos = localTours.flat()
export const localTour = (id?: string | null) => localTours.find((group) => group.some((p) => p.id === id))

// Some photographs were taken from an aircraft or an upper deck. Use
// the nearby public entrance for walking after an elevated comparison.
export function walkingPose(shot: Photo) {
  return shot.flyHeight === undefined
    ? shot
    : (sites.find((s) => s.id === (shot.landmark ?? shot.id)) ?? shot)
}

// Each source is the file’s Wikimedia Commons page ID.
export const regionPhotos: {
  id: string
  title: string
  author: string
  source: number
  license: string
}[] = [
  {
    id: 'erin',
    title: 'Erin Mills Town Centre and glass sphere from above',
    author: 'Canmenwalker',
    source: 122346191,
    license: 'CC BY 4.0',
  },
  {
    id: 'malton',
    title: 'Avro CF-100 Canuck on display in Malton',
    author: 'André Gerwing',
    source: 147157089,
    license: 'CC BY-SA 4.0',
  },
  {
    id: 'bradley',
    title: 'Bradley House seen from the rear garden',
    author: 'Briantoronto',
    source: 21099684,
    license: 'CC BY-SA 3.0',
  },
  {
    id: 'marina',
    title: 'Lakefront Promenade Marina at sunset',
    author: 'Kevin Cabral',
    source: 68677289,
    license: 'CC BY 2.0',
  },
  {
    id: 'paramount',
    title: 'Paramount Fine Foods Centre at night',
    author: 'JFVoll',
    source: 148383064,
    license: 'CC BY-SA 4.0',
  },
  {
    id: 'arms',
    title: 'Arsenal Lands water tower, 300 m northeast of the inspection building',
    author: 'Kevin Cabral',
    source: 68677286,
    license: 'CC BY 2.0',
  },
  ...localPhotos.map(({ id, title, author, source, year, licence }) => ({
    id,
    title: title + ' in ' + year,
    author,
    source,
    license: licence,
  })),
]
