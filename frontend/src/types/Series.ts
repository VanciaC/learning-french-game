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
  document: SeriesDocument | null
}

export type SeriesProgress = {
  series: Series | null
  /** Combien de révisions rapportent encore des sous aujourd'hui, dans ce lieu. */
  paidReviewsLeft: number
}

export type StartedSeries = SeriesProgress & { series: Series }
