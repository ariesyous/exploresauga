import { cooksvillePhotos } from './cooksville-photos.ts'
import type { Photo } from './photos.ts'

// Each group stays within one neighbourhood so nearby tiles can stream
// while the viewer changes angles without moving the parked player.
export const localTours: Photo[][] = [cooksvillePhotos]
export const localPhotos = localTours.flat()
export const localTour = (id?: string | null) => localTours.find((group) => group.some((p) => p.id === id))

// Each source is the file’s Wikimedia Commons page ID.
export const regionPhotos: {
  id: string
  title: string
  author: string
  source: number
  license: string
}[] = [
  {
    id: 'port',
    title: 'Port Credit Lighthouse from the river',
    author: 'Canmenwalker',
    source: 118621701,
    license: 'CC BY 4.0',
  },
  {
    id: 'streetsville',
    title: 'Streetsville Village Square and cenotaph',
    author: 'Canmenwalker',
    source: 125944156,
    license: 'CC BY 4.0',
  },
  {
    id: 'erin',
    title: 'Erin Mills Town Centre and glass sphere from above',
    author: 'Canmenwalker',
    source: 122346191,
    license: 'CC BY 4.0',
  },
  {
    id: 'pearson',
    title: 'Pearson control tower and taxiing Airbus A350',
    author: 'VynedJ',
    source: 196387485,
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
    id: 'meadowvale',
    title: 'Meadowvale Community Centre and Library',
    author: 'Jjj84206',
    source: 121013268,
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
