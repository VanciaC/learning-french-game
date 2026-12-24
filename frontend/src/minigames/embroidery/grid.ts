import type { Point } from '../MiniGame'
import { COLUMNS } from './motifs'

export const CELL = 28

/** Le coin en haut à gauche de la grille, centrée dans l'image. */
export function getOrigin(rows: number): Point {
  return { x: 160 - (COLUMNS * CELL) / 2, y: 100 - (rows * CELL) / 2 }
}

/** Le numéro de la case sous le doigt, ou null à côté de la grille. */
export function getCellAt(point: Point, rows: number): number | null {
  const origin = getOrigin(rows)
  const column = Math.floor((point.x - origin.x) / CELL)
  const row = Math.floor((point.y - origin.y) / CELL)
  const isInside = column >= 0 && column < COLUMNS && row >= 0 && row < rows

  return isInside ? row * COLUMNS + column : null
}
