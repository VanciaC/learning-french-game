import { getWords } from '../dictionary/text'
import { PLACES } from '../village/places'
import type { PickedText } from './NotebookContext'

const MAX_WORDS = 14
const MAX_LENGTH = 120
const MAX_SENTENCE = 400
const BLOCKS = 'p, li, dd, dt, blockquote, figcaption, h1, h2, h3, h4, label, section, article'
/** Ce qu'elle écrit elle-même, et ce qui s'ouvre par-dessus le jeu. */
const IGNORED = 'input, textarea, [contenteditable], dialog, [data-no-words]'

/** La phrase du texte qui contient ce mot. */
export function findSentence(text: string, block: string): string {
  const sentences = block.replace(/\s+/g, ' ').trim().split(/(?<=[.!?…])\s+(?=[\p{Lu}«“"—])/u)
  const sentence = sentences.find((candidate) => candidate.includes(text)) ?? text

  return sentence.length > MAX_SENTENCE ? text : sentence
}

/** Le mot ou l'expression que la joueuse vient de sélectionner, ou null si ça n'en est pas un. */
export function readSelection(selection: Selection | null): PickedText | null {
  if (!selection || selection.isCollapsed || !selection.anchorNode) return null

  const text = selection.toString().replace(/\s+/g, ' ').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
  const words = getWords(text)
  if (words.length === 0 || words.length > MAX_WORDS || text.length > MAX_LENGTH || !/\p{L}{2}/u.test(text)) return null

  const { anchorNode } = selection
  const element = anchorNode instanceof Element ? anchorNode : anchorNode.parentElement
  if (!element || element.closest(IGNORED)) return null

  const origin = element.closest<HTMLElement>('[data-place]')?.dataset.place

  return {
    text,
    sentence: findSentence(text, element.closest(BLOCKS)?.textContent ?? text),
    isSecret: element.closest('[data-unanswered]') !== null,
    place: PLACES.find(({ id }) => id === origin)?.id,
  }
}
