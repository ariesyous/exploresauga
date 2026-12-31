import type { Photo } from './photos.ts'

// The first two poses are also selectable destinations. The pergola camera
// stays in the same two streamed tiles so the player can step out of the tour.
export const cooksvillePhotos: Photo[] = [
  {
    id: 'cooksville',
    title: 'Cooksville GO Station',
    author: 'Canmenwalker',
    source: 120969808,
    licence: 'CC BY 4.0',
    x: 576.6,
    z: -1588.2,
    yaw: -0.53,
    pitch: -0.334,
    fov: 1.1,
    aspect: 4 / 3,
    year: 2021,
  },
  {
    id: 'five-and-ten',
    title: 'Hurontario from Dundas Street',
    author: 'Canmenwalker',
    source: 125942223,
    licence: 'CC BY 4.0',
    x: 732.7,
    z: -2174.55,
    yaw: 0.303,
    pitch: -0.09,
    fov: 0.91,
    aspect: 4 / 3,
    year: 2022,
  },
  {
    id: 'cooksville-sign',
    landmark: 'five-and-ten',
    title: 'Cooksville · Four Corners',
    author: 'T. H. Mosher',
    source: 126176073,
    licence: 'CC BY-SA 4.0',
    x: 762.4,
    z: -2180.46,
    yaw: 1.962,
    pitch: -0.16,
    fov: 1.09,
    aspect: 4503 / 3104,
    year: 2022,
  },
]
