import { countStored } from '../shop/storage'
import type { MaterialStore, MaterialType } from '../types/Material'
import type { Need } from './needs'

const TYPES: MaterialType[] = ['fabric', 'thread', 'button']

export type Purchase = {
  cost: number
  /** Ce qui empêche d'acheter, ou null si tout va bien. */
  obstacle: string | null
}

function countMissing({ owned, needed }: Need): number {
  return Math.max(0, needed - owned)
}

/** Ce que coûtent les matières qui manquent, ou null s'il ne manque rien. */
export function getPurchase(needs: Need[], store: MaterialStore, coins: number): Purchase | null {
  const missing = needs.filter((need) => countMissing(need) > 0)
  if (missing.length === 0) return null

  const cost = missing.reduce((total, need) => total + countMissing(need) * need.material.price, 0)

  return { cost, obstacle: getPurchaseObstacle(missing, store, cost - coins) }
}

function getPurchaseObstacle(missing: Need[], store: MaterialStore, missingCoins: number): string | null {
  const lockedBy = missing.find(({ material }) => material.lockedBy)?.material.lockedBy
  if (lockedBy) return `Il faut : ${lockedBy}`
  if (TYPES.some((type) => isTooMuch(type, missing, store))) return 'Plus de place dans ta réserve'
  if (missingCoins > 0) return `Il te manque ${missingCoins} ${missingCoins > 1 ? 'sous' : 'sou'}`

  return null
}

function isTooMuch(type: MaterialType, missing: Need[], store: MaterialStore): boolean {
  const added = missing
    .filter(({ material }) => material.type === type)
    .reduce((total, need) => total + countMissing(need), 0)

  return added > 0 && countStored(store, type) + added > store.capacities[type]
}
