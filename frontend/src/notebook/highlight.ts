import { normalize } from '../dictionary/text'

/** Coupe la phrase autour du mot, pour le surligner. Conjugué, on ne le retrouve pas : la phrase reste entière. */
export function findExpression(sentence: string, text: string): [before: string, found: string, after: string] {
  const clean = sentence.replace(/\s+/g, ' ').trim()
  const start = normalize(clean).indexOf(normalize(text))
  if (start === -1) return [clean, '', '']

  return [clean.slice(0, start), clean.slice(start, start + text.length), clean.slice(start + text.length)]
}
