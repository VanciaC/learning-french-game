import type { Hero } from '../types/Hero'

/**
 * Adapte un texte écrit d'avance au personnage :
 * « {name} » devient son prénom, et « {venue|venu} » garde le féminin ou le masculin.
 */
export function personalize(text: string, { name, gender }: Pick<Hero, 'name' | 'gender'>): string {
  return text
    .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, feminine: string, masculine: string) => (gender === 'woman' ? feminine : masculine))
    // Une fonction, et pas le prénom directement : replace donne un sens spécial au signe $.
    .replaceAll('{name}', () => name)
}
