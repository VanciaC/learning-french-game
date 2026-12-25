import type { SeriesDocument, SeriesExercise } from '../types/Series'

/**
 * Le déroulé d'un document court au DALF C1 : on lit les questions, on écoute une seule fois, on finit de répondre.
 * L'examen donne quelques dizaines de secondes pour deux à cinq questions. Ici, il y en a jusqu'à six :
 * le temps suit donc leur nombre. Les durées sont en secondes.
 */
const READING_PER_QUESTION = 15
const ANSWERING_PER_QUESTION = 25

export type Rhythm = {
  /** Pour lire les questions avant d'écouter. */
  reading: number
  /** Après l'écoute. */
  answering: number
}

/** Les questions posées sur une émission : à l'académie, la série en mélange plusieurs lieux. */
export function getQuestions(exercises: SeriesExercise[], { title }: SeriesDocument): string[] {
  return exercises.filter(({ document }) => document?.title === title).map(({ sentence }) => sentence)
}

export function getRhythm(questions: number): Rhythm {
  return { reading: questions * READING_PER_QUESTION, answering: questions * ANSWERING_PER_QUESTION }
}
