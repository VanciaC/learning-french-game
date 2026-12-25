import type { PlaceId } from '../village/places'

/** La journée au village. Le jour se lève à 4 h, et c'est la joueuse qui laisse tomber la nuit. */
export type Day = {
  isNight: boolean
  /** Les lieux où il manque une série pour finir la tournée du jour. L'académie et le champ n'en font pas partie. */
  placesLeft: PlaceId[]
}
