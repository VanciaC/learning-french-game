import type { Point } from '../MiniGame'
import type { StitchType } from './chart'

export type Move = {
  /** Le rond où passer la pointe de l'aiguille droite. */
  point: Point
  /** La flèche qui fait le même geste au clavier. */
  key: 'ArrowLeft' | 'ArrowUp' | 'ArrowDown' | 'ArrowRight'
}

/** La maille à tricoter, au bout de l'aiguille gauche. */
export const LOOP: Point = { x: 164, y: 92 }
/** Où se repose l'aiguille droite entre deux mailles. */
export const REST: Point = { x: 236, y: 92 }

/** Piquer, enrouler le fil, tirer la boucle, lâcher la maille. */
export const GESTURES: Record<StitchType, Move[]> = {
  /** À l'endroit, le fil passe par-dessus. */
  knit: [
    { point: LOOP, key: 'ArrowLeft' },
    { point: { x: 136, y: 52 }, key: 'ArrowUp' },
    { point: { x: 180, y: 120 }, key: 'ArrowDown' },
    { point: REST, key: 'ArrowRight' },
  ],
  /** À l'envers, le même tour se fait dans l'autre sens. */
  purl: [
    { point: LOOP, key: 'ArrowLeft' },
    { point: { x: 136, y: 132 }, key: 'ArrowDown' },
    { point: { x: 180, y: 64 }, key: 'ArrowUp' },
    { point: REST, key: 'ArrowRight' },
  ],
}
