import { PLACES, type PlaceId } from './places'

/** Le lieu d'exercices de cette page, ou null dans l'atelier, à la mercerie et au village. */
export function findLearningPlace(pathname: string): PlaceId | null {
  const place = PLACES.find(({ path }) => path && (pathname === path || pathname.startsWith(`${path}/`)))

  return place && place.id !== 'workshop' && place.id !== 'shop' ? place.id : null
}
