import type { PlaceId } from '../village/places'

/** Une idée attendue dans une réponse rédigée. */
export type Idea = {
  label: string
  found: boolean
}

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
  /** Le nombre d'idées à donner dans une réponse rédigée. Vide quand il suffit de choisir. */
  ideasNeeded: number | null
  /** La grille du correcteur, une fois la réponse donnée. */
  ideas: Idea[] | null
}

/** Une vraie émission, et ce qu'il faut citer pour avoir le droit de la diffuser. */
export type Recording = {
  /** Un fichier à nous, ou une vidéo qui reste chez YouTube. */
  file: string | null
  video: string | null
  author: string
  license: string
  source: string
}

export type SeriesDocument = {
  title: string
  genre: string
  paragraphs: string[]
  recording: Recording | null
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
