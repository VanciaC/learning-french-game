import type { Creation } from '../types/Sewing'
import type { SewingStep } from './steps'

export type Flaw = {
  step: SewingStep
  isBig: boolean
}

/** Les mêmes seuils que les commentaires de StepGame. */
const CLEAN_SCORE = 70
const PASSABLE_SCORE = 45

/** Les étapes ratées, qui laissent une trace sur le vêtement. */
export function getFlaws({ steps, scores }: Pick<Creation, 'steps' | 'scores'>): Flaw[] {
  return scores
    .map((score, index) => ({ step: steps[index], score }))
    .filter(({ score }) => score < CLEAN_SCORE)
    .map(({ step, score }) => ({ step, isBig: score < PASSABLE_SCORE }))
}
