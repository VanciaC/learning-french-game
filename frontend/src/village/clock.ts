import type { Point } from './places'

export type Hand = 'hour' | 'minute'

/** La part du cadran que couvre chaque aiguille. */
const REACH: Record<Hand, number> = { hour: 0.5, minute: 0.85 }

/** L'angle de l'aiguille, en tours, à partir de midi. */
function getTurn(hand: Hand, time: Date): number {
  const minutes = time.getMinutes() / 60

  return hand === 'minute' ? minutes : ((time.getHours() % 12) + minutes) / 12
}

/** Les pixels d'une aiguille, autour du centre du cadran : une ligne sans aucun pixel à moitié rempli. */
export function getHandPixels(hand: Hand, time: Date, radius: number): Point[] {
  const angle = getTurn(hand, time) * 2 * Math.PI
  const reach = REACH[hand] * radius
  const x = Math.sin(angle) * reach
  const y = -Math.cos(angle) * reach
  const steps = Math.round(Math.max(Math.abs(x), Math.abs(y)))

  return Array.from({ length: steps + 1 }, (_, step) => ({
    x: Math.round((x * step) / steps),
    y: Math.round((y * step) / steps),
  }))
}
