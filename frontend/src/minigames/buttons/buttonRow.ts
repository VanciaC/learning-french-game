import { RANDOM_TEMPOS } from '../difficulty'
import type { Point } from '../MiniGame'

export type Button = {
  /** Le décalage du bouton par rapport au milieu de l'image. */
  x: number
  /** Les trous, dans l'ordre où on les pique, par rapport au milieu du bouton. */
  holes: Point[]
  /** Vitesse de l'aiguille au-dessus de ce bouton, en pixels par seconde. */
  speed: number
}

const TWO_HOLES: Point[] = [{ x: -12, y: 0 }, { x: 12, y: 0 }]
const FOUR_HOLES: Point[] = [{ x: -11, y: -10 }, { x: 11, y: 10 }, { x: 11, y: -10 }, { x: -11, y: 10 }]

const PLACES = [-34, -18, 0, 18, 34]

const ROWS: Record<string, { count: number; speed: number; holes: Point[] }> = {
  cushion: { count: 3, speed: 80, holes: TWO_HOLES },
  cardigan: { count: 4, speed: 85, holes: TWO_HOLES },
  shirt: { count: 5, speed: 95, holes: TWO_HOLES },
  coat: { count: 4, speed: 90, holes: FOUR_HOLES },
}

/** La place et la vitesse de chaque bouton sont tirées au sort. */
export function getButtonRow(pattern: string, random = Math.random): Button[] {
  const { count, speed, holes } = ROWS[pattern] ?? ROWS.cardigan
  const pick = (choices: number[]) => choices[Math.floor(random() * choices.length)]

  return Array.from({ length: count }, () => ({ x: pick(PLACES), holes, speed: speed * pick(RANDOM_TEMPOS) }))
}
