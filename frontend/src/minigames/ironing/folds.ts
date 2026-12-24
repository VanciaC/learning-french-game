export type Fold = {
  /** La chaleur idéale pour ce pli, de 0 à 100 : le milieu de la zone verte. */
  target: number
  /** La moitié de la zone verte, en degrés, avant l'effet du tissu et du fer. */
  tolerance: number
  /** Ce que le fer chauffe en une seconde. */
  speed: number
}

const TARGETS = [48, 58, 68, 78, 86]
const TEMPOS = [0.8, 1, 1.25]

const PILES: Record<string, { count: number; speed: number; tolerance: number }> = {
  scarf: { count: 6, speed: 75, tolerance: 3.6 },
  skirt: { count: 7, speed: 80, tolerance: 3.2 },
  blanket: { count: 8, speed: 80, tolerance: 3 },
  dress: { count: 9, speed: 85, tolerance: 2.8 },
  coat: { count: 12, speed: 90, tolerance: 2.4 },
}

/** La zone verte et la vitesse de chaque pli sont tirées au sort. */
export function getFolds(pattern: string, random = Math.random): Fold[] {
  const { count, speed, tolerance } = PILES[pattern] ?? PILES.scarf
  const pick = (choices: number[]) => choices[Math.floor(random() * choices.length)]

  return Array.from({ length: count }, () => ({ target: pick(TARGETS), speed: speed * pick(TEMPOS), tolerance }))
}
