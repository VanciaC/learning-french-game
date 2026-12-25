import type { PlaceId } from '../village/places'

export type Quest = {
  id: number
  title: string
  description: string
  skill: string
  place: PlaceId
  rewardCoins: number
  completed: boolean
  /** Combien de séries rapportent encore des sous aujourd'hui. À zéro, le lieu est fermé. */
  paidSeriesLeft: number
}
