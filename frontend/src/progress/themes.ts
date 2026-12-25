import type { ThemeProgress, ThemeState } from '../types/Progress'
import type { Chapter } from './chapters'

/** L'API attend trois réponses avant de juger : à trois manquantes, le thème n'a jamais été vu. */
const NEVER_SEEN = 3

/** Ce qui demande du travail d'abord, ce qui est su à la fin. */
const ORDER: ThemeState[] = ['weak', 'new', 'known']

export function getChapterThemes(themes: ThemeProgress[], { placeId }: Chapter): ThemeProgress[] {
  return themes
    .filter(({ place }) => place === placeId)
    .sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state) || a.rate - b.rate)
}

export function countStates(themes: ThemeProgress[]): Record<ThemeState, number> {
  const count = (wanted: ThemeState) => themes.filter(({ state }) => state === wanted).length

  return { known: count('known'), weak: count('weak'), new: count('new') }
}

/** Le thème à travailler ensuite, ou undefined quand tout est su. */
export function findNextTheme(sortedThemes: ThemeProgress[]): ThemeProgress | undefined {
  return sortedThemes.find(({ state }) => state !== 'known')
}

export function describeState({ state, rate, answersLeft }: ThemeProgress): string {
  if (state === 'known') return `✓ Su, ${rate} %`
  if (state === 'weak') return `À reprendre, ${rate} %`

  return answersLeft === NEVER_SEEN ? 'Pas encore vu' : `Encore ${answersLeft} réponse${answersLeft > 1 ? 's' : ''}`
}
