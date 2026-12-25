import type { Hero } from '../types/Hero'

/** Ce qu'un habitant doit savoir pour s'adresser à quelqu'un. */
export type Listener = Pick<Hero, 'name' | 'gender'>

/** Un bout de phrase. Le prénom est à part, pour l'afficher autrement. */
export type Piece = { text: string; isName: boolean }

/**
 * Adapte un texte écrit d'avance au personnage :
 * « {name} » devient son prénom, et « {venue|venu} » garde le féminin ou le masculin.
 * On repère le prénom à sa place dans le texte : le chercher après coup colorerait aussi le mot
 * « pont » pour quelqu'un qui s'appelle Pont.
 */
export function personalize(text: string, { name, gender }: Listener): Piece[] {
  return text
    .replace(/ (?=[!?:;»])/g, '\u00a0') // Un « ! » ne passe jamais seul à la ligne.
    .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, feminine: string, masculine: string) => (gender === 'woman' ? feminine : masculine))
    .split(/(\{name\})/)
    .filter((part) => part !== '')
    .map((part) => (part === '{name}' ? { text: name, isName: true } : { text: part, isName: false }))
}

/** La phrase entière, d'un seul tenant. */
export function joinPieces(pieces: Piece[]): string {
  return pieces.map(({ text }) => text).join('')
}

/** Garde ce qui se trouve entre deux positions de la phrase : un prénom à moitié dit reste un prénom. */
export function slicePieces(pieces: Piece[], start: number, end: number): Piece[] {
  let position = 0

  return pieces.flatMap(({ text, isName }) => {
    const from = position
    position += text.length
    const part = text.slice(Math.max(0, start - from), Math.max(0, end - from))

    return part === '' ? [] : [{ text: part, isName }]
  })
}
