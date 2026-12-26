import type { PlaceId } from '../village/places'

export type NewWord = {
  text: string
  definition: string
  nature: string | null
  /** La phrase où elle l'a rencontré. */
  context: string | null
  place: PlaceId | null
}

export type SavedWord = NewWord & {
  id: number
  known: boolean
  savedAt: string
}
