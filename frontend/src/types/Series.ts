import type { PlaceId } from '../village/places'

export type SeriesExercise = {
  id: number
  theme: string
  sentence: string
  choices: string[]
  isNew: boolean
  answer: string | null
  correct: boolean | null
  solution: string | null
  explanation: string | null
  source: string | null
  /** Le lieu d'où vient l'exercice. Au champ et à l'académie, une série en mélange plusieurs. */
  place: PlaceId
  document: SeriesDocument | null
}

export type SeriesDocument = {
  title: string
  genre: string
  paragraphs: string[]
}

export type Series = {
  id: number
  finished: boolean
  coinsEarned: number | null
  exercises: SeriesExercise[]
}

export type SeriesProgress = {
  series: Series | null
  /** Combien de séries rapportent encore des sous aujourd'hui, dans ce lieu. À zéro, il est fermé. */
  paidSeriesLeft: number
}

export type StartedSeries = SeriesProgress & { series: Series }
