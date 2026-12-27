import { normalize } from '../dictionary/text'
import { CONNECTOR } from './senses'
import type { SavedWord } from '../types/SavedWord'
import type { PlaceId } from '../village/places'

export type WordKind = 'vocabulary' | 'expression' | 'connector'
export type WordState = 'review' | 'known'

/** null veut dire « tous » : ce critère ne trie rien. */
export type WordFilter = {
  kind: WordKind | null
  state: WordState | null
  place: PlaceId | null
  search: string
}

export const NO_FILTER: WordFilter = { kind: null, state: null, place: null, search: '' }

/** Avec une définition à soi, le mot n'a pas de nature : plusieurs mots font alors une expression. */
export function getKind({ nature, text }: SavedWord): WordKind {
  // « Cependant » est un adverbe pour le dictionnaire : seul celui du jeu le range avec les connecteurs.
  if (nature === CONNECTOR || nature?.startsWith('conjonction')) return 'connector'

  return nature === 'expression' || (nature === null && text.includes(' ')) ? 'expression' : 'vocabulary'
}

export function getState({ known }: SavedWord): WordState {
  return known ? 'known' : 'review'
}

/** « Épée » se retrouve en tapant « epee ». */
function simplify(text: string): string {
  return normalize(text).normalize('NFD').replace(/\p{M}/gu, '').replaceAll('œ', 'oe')
}

export function filterWords(words: SavedWord[], { kind, state, place, search }: WordFilter): SavedWord[] {
  const searched = simplify(search)

  return words.filter((word) => (
    (kind === null || getKind(word) === kind)
    && (state === null || getState(word) === state)
    && (place === null || word.place === place)
    && simplify(word.text).includes(searched)
  ))
}

export function isFiltering({ kind, state, place, search }: WordFilter): boolean {
  return kind !== null || state !== null || place !== null || search.trim() !== ''
}

/** Les lieux où elle a déjà gardé un mot. */
export function listPlaces(words: SavedWord[]): PlaceId[] {
  return [...new Set(words.map(({ place }) => place))].filter((place) => place !== null)
}
