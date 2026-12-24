import { expect, it } from 'vitest'
import type { Material, MaterialStore } from '../types/Material'
import type { Need } from './needs'
import { getPurchase } from './purchase'

const COTTON: Material = {
  id: 1, code: 'cotton', type: 'fabric', name: 'Coton', description: '',
  price: 20, resalePrice: 10, lockedBy: null, stock: { sage: 1 }, extraSpools: 0,
}
const THREAD: Material = { ...COTTON, id: 2, code: 'thread', type: 'thread', price: 5, stock: { pink: 3 } }
const STORE: MaterialStore = { capacities: { fabric: 2, thread: 4, button: 5 }, materials: [COTTON, THREAD] }

const need = (material: Material, owned: number, needed: number): Need => ({ material, label: '', owned, needed })

it('ne propose rien quand tout est là', () => {
  expect(getPurchase([need(COTTON, 1, 1)], STORE, 100)).toBeNull()
})

it('ne compte que ce qui manque', () => {
  expect(getPurchase([need(COTTON, 0, 1), need(THREAD, 1, 2)], STORE, 25)).toEqual({ cost: 25, obstacle: null })
})

it('dit combien de sous il manque', () => {
  expect(getPurchase([need(COTTON, 0, 1)], STORE, 19)?.obstacle).toBe('Il te manque 1 sou')
})

it('prévient quand la réserve est pleine', () => {
  expect(getPurchase([need(THREAD, 0, 2)], STORE, 100)?.obstacle).toBe('Plus de place dans ta réserve')
})

it('demande l’outil qui débloque la matière', () => {
  const silk = { ...COTTON, lockedBy: 'Étagère à tissus' }
  expect(getPurchase([need(silk, 0, 1)], STORE, 100)?.obstacle).toBe('Il faut : Étagère à tissus')
})
