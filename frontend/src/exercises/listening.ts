import type { SeriesDocument, SeriesExercise } from '../types/Series'

/**
 * Le déroulé de la compréhension orale, tel que le donnent les consignes des sujets du DALF C1.
 * Les durées sont en secondes. Pour un document court, l'examen laisse de 20 à 50 secondes, puis de 30 secondes à 1 minute.
 */
export type Rhythm = {
  /** Pour lire les questions avant d'écouter. */
  reading: number
  plays: number
  /** Entre deux écoutes, pour commencer à répondre. */
  between: number
  /** Après la dernière écoute. */
  answering: number
}

const SHORT: Rhythm = { reading: 50, plays: 1, between: 0, answering: 60 }
const LONG: Rhythm = { reading: 180, plays: 2, between: 180, answering: 300 }

/** Un document court dure moins de deux minutes. */
const SHORT_LIMIT = 120

/** Les questions posées sur une émission : à l'académie, la série en mélange plusieurs lieux. */
export function getQuestions(exercises: SeriesExercise[], { title }: SeriesDocument): string[] {
  return exercises.filter(({ document }) => document?.title === title).map(({ sentence }) => sentence)
}

export function getRhythm(duration: number): Rhythm {
  return duration < SHORT_LIMIT ? SHORT : LONG
}
