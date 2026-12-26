import type { SeriesExercise } from '../types/Series'
import { parseSentence } from './sentence'

export type LearnedWord = {
  text: string
  sentence: string
  /** Ce que le jeu vient d'en dire : l'explication est déjà vérifiée, et elle colle à la phrase. */
  lesson: string
}

/** Le mot ou l'expression qu'une question corrigée vient d'apprendre. Seuls le café et le marché travaillent le vocabulaire. */
export function getLearnedWord({ place, sentence, solution, explanation }: SeriesExercise): LearnedWord | null {
  if ((place !== 'cafe' && place !== 'market') || solution === null) return null

  const { before, expression, hasGap, after } = parseSentence(sentence)
  const [firstLine] = (explanation ?? '').split('\n')

  if (hasGap) return { text: solution, sentence: `${before}${solution}${after}`.trim(), lesson: firstLine }

  return expression ? { text: expression, sentence: `${before}${expression}${after}`.trim(), lesson: solution } : null
}
