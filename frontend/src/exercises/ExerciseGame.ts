import type { ComponentType } from 'react'
import type { SeriesDocument, SeriesExercise } from '../types/Series'
import type { PlaceId } from '../village/places'

export type SceneProps = {
  exercises: SeriesExercise[]
  /** La phrase affichée, ou null avant le début et après la fin. */
  current: SeriesExercise | null
  /** Le texte sur lequel porte la question, s'il y en a un. Il reste affiché après la dernière. */
  document: SeriesDocument | null
}

/** L'habitant qui accueille la joueuse dans un lieu. */
export type Host = {
  name: string
  job: string
  portrait: string
  /** Le même, une fois la nuit tombée : à la lanterne, à la bougie, en bonnet de nuit… */
  nightPortrait: string
}

/** Après les séries payées du jour, le lieu ferme. La nuit, il rouvre pour s'entraîner, sans gagner de sous. */
export type Night = {
  /** Ce que dit l'hôte devant la porte fermée. */
  closed: string
  /** Le bouton pour entrer quand même. */
  action: string
  /** Son accueil, une fois à l'intérieur. */
  story: string
}

/** Le visage de l'habitant, selon l'heure du village. */
export function getPortrait({ portrait, nightPortrait }: Host, isNight: boolean): string {
  return isNight ? nightPortrait : portrait
}

/** La nuit, on s'entraîne sans gagner de sous. L'examen du jour, lui, reste un vrai examen. */
export function isTraining({ isExam }: ExerciseGame, isNight: boolean): boolean {
  return isNight && !isExam
}

/** Tout ce qui change d'un lieu à l'autre. Le reste (questions, corrections, sous) est commun. */
export type ExerciseGame = {
  placeId: PlaceId
  title: string
  host: Host
  story: string
  rules: string[]
  night: Night
  comments: { perfect: string; good: string; hard: string }
  /** La phrase est dite par quelqu'un : on l'affiche dans une bulle. */
  isSpoken: boolean
  /** Le lieu ne propose que des questions déjà vues : elles y sont payées en entier. */
  isReview?: boolean
  /** Rien n'est corrigé avant la fin, et le résultat est un relevé de notes. Un seul par jour, même la nuit. */
  isExam?: boolean
  /** Ce que dit l'hôte quand il n'a aucun exercice à donner. */
  nothingToDo?: string
  /** Une porte vers un autre coin du lieu, à l'accueil. */
  door?: { path: string; label: string }
  /** De quoi refaire l'exercice autrement, une fois la réponse donnée. */
  Practice?: ComponentType<{ exercise: SeriesExercise }>
  Scene: ComponentType<SceneProps>
}
