import type { SavedWord } from '../types/SavedWord'
import { normalize } from '../dictionary/text'

export type WordFilter = 'review' | 'known' | 'all'

/** « Épée » se retrouve en tapant « epee ». */
function simplify(text: string): string {
  return normalize(text).normalize('NFD').replace(/\p{M}/gu, '').replaceAll('œ', 'oe')
}

export function filterWords(words: SavedWord[], filter: WordFilter, search: string): SavedWord[] {
  const searched = simplify(search)

  return words.filter(({ text, known }) => (
    (filter === 'all' || known === (filter === 'known')) && simplify(text).includes(searched)
  ))
}
