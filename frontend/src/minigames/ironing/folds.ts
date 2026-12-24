import { RANDOM_TEMPOS } from '../difficulty'

export type Fold = {
  /** La chaleur idéale pour ce pli, de 0 à 100 : le milieu de la zone verte. */
  target: number
  /** Ce que le fer chauffe en une seconde. */
  speed: number
}

const TARGETS = [48, 57, 66, 74, 82]

const PILES: Record<string, { count: number; speed: number }> = {
  scarf: { count: 6, speed: 75 },
  skirt: { count: 7, speed: 80 },
  blanket: { count: 8, speed: 80 },
  dress: { count: 9, speed: 85 },
  coat: { count: 12, speed: 90 },
}

/** La zone verte et la vitesse de chaque pli sont tirées au sort. */
export function getFolds(pattern: string, random = Math.random): Fold[] {
  const { count, speed } = PILES[pattern] ?? PILES.scarf
  const pick = (choices: number[]) => choices[Math.floor(random() * choices.length)]

  return Array.from({ length: count }, () => ({ target: pick(TARGETS), speed: speed * pick(RANDOM_TEMPOS) }))
}
