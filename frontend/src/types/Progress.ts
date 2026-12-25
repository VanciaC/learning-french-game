import type { PlaceId } from '../village/places'

/** « new » : pas encore assez de réponses pour juger. */
export type ThemeState = 'new' | 'weak' | 'known'

export type ThemeProgress = {
  place: PlaceId
  theme: string
  state: ThemeState
  /** Le pourcentage de bonnes réponses parmi les dernières. */
  rate: number
  /** Les réponses qui manquent encore avant de pouvoir juger. */
  answersLeft: number
}
