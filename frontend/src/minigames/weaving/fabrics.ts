import type { Pedal } from './draft'

export type Feel = {
  /** Les coups de peigne après chaque pédale, en croches : un rang en compte huit, et la pédale tombe sur la première. */
  beats: Record<Pedal, number[]>
  /** La place de la deuxième croche dans le temps : 0,5 la met au milieu, plus grand la fait traîner. */
  swing: number
  /** L'épaisseur des fils, en pixels. */
  thread: number
}

/** Chaque tissu a son rythme : ce n'est pas seulement plus ou moins vite. */
const FEELS: Record<string, Feel> = {
  /** Régulier : tout tombe sur les temps. */
  cotton: { beats: { left: [4], right: [4, 6] }, swing: 0.5, thread: 2 },
  /** Raide : des coups secs, serrés à droite. */
  linen: { beats: { left: [2, 4], right: [4, 5, 6] }, swing: 0.5, thread: 2 },
  /** Duveteux : ça se balance, comme un air de jazz. */
  merino: { beats: { left: [4, 7], right: [3, 4] }, swing: 0.64, thread: 3 },
  /** Glissant : presque tout tombe entre les temps. */
  silk: { beats: { left: [3, 6], right: [3, 5, 7] }, swing: 0.5, thread: 1 },
}

export function getFeel(fabric: string): Feel {
  return FEELS[fabric] ?? FEELS.cotton
}
