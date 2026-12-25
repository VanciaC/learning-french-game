import type { PlaceId } from '../village/places'

export type Quest = {
  id: number
  title: string
  description: string
  skill: string
  place: PlaceId
  /** La récompense d'un sans-faute, pour la première série du jour. */
  rewardCoins: number
  /** Ce que rapporterait un sans-faute maintenant : tout, la moitié, ou rien. */
  nextRewardCoins: number
  completed: boolean
  /** Combien de séries rapportent encore des sous aujourd'hui. À zéro, le lieu est fermé. */
  paidSeriesLeft: number
  /** Trois dans la plupart des lieux, une seule à l'académie. */
  paidSeriesPerDay: number
}
