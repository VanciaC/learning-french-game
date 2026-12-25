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
  /** Le nombre de mots demandés, pour un essai. */
  minWords: number | null
  /** La grille du correcteur, une fois la réponse donnée. */
  ideas: Idea[] | null
}

/** Une œuvre publiée ailleurs, et ce qu'il faut citer pour avoir le droit de la montrer. */
export type Publication = {
  author: string
  license: string
  /** La page d'origine. */
  source: string
  /** Le fichier son, dans public/recordings. */
  file: string | null
  /** L'identifiant sur YouTube. */
  video: string | null
  /** L'image qui compte les lectures, quand l'éditeur demande de l'afficher. */
  counter: string | null
}

export type SeriesDocument = {
  title: string
  genre: string
  paragraphs: string[]
  publication: Publication | null
  /** Qui parle, et de quoi : à lire avant d'écouter. */
  introduction: string | null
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
