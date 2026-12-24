import type { Color } from '../shop/colors'
import { COLORS } from '../shop/colors'
import type { Material } from '../types/Material'

/** Trois planches, deux étages de coupons par planche, cinq coupons par étage. */
export const SHELF_PLACES = 30
const COLUMNS = 5
const LEVELS = 2
const COUPON = { width: 15, height: 11 }
/** Le dessus de chaque planche, du haut vers le bas, en pixels du dessin. */
const BOARDS = [36, 66, 101]
const LEFT = 13

export type Coupon = {
  fabric: string
  color: Color
}

/** Un coupon par tissu en stock. S'il y en a trop, on en garde un échantillon régulier. */
export function listCoupons(materials: Material[]): Coupon[] {
  const coupons = materials
    .filter(({ type }) => type === 'fabric')
    .flatMap(({ code, stock }) =>
      COLORS.flatMap((color) =>
        Array.from({ length: stock[color.code] ?? 0 }, () => ({ fabric: code, color })),
      ),
    )
  const count = Math.min(SHELF_PLACES, coupons.length)

  return Array.from({ length: count }, (_, index) => coupons[Math.floor((index * coupons.length) / count)])
}

/** La place d'un coupon : de gauche à droite, puis au-dessus, puis sur la planche suivante. */
export function getPlace(index: number): { x: number; y: number } {
  const board = Math.floor(index / (COLUMNS * LEVELS))
  const level = Math.floor(index / COLUMNS) % LEVELS

  return {
    x: LEFT + (index % COLUMNS) * COUPON.width,
    y: BOARDS[board] - (level + 1) * COUPON.height,
  }
}
