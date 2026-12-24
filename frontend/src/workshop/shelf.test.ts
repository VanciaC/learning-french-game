import { expect, it } from 'vitest'
import type { Material } from '../types/Material'
import { getPlace, listCoupons, SHELF_PLACES } from './shelf'

const COTTON: Material = {
  id: 1,
  code: 'cotton',
  type: 'fabric',
  name: 'Coton',
  description: '',
  price: 20,
  resalePrice: 10,
  lockedBy: null,
  stock: { sage: 2, cherry: 1 },
  extraSpools: 0,
}
const SILK: Material = { ...COTTON, id: 2, code: 'silk', stock: { plum: 40 } }
const THREAD: Material = { ...COTTON, id: 3, code: 'thread', type: 'thread', stock: { cream: 4 } }

it('met un coupon par tissu en stock, sans le fil', () => {
  const coupons = listCoupons([THREAD, COTTON])

  expect(coupons.map(({ color }) => color.code)).toEqual(['cherry', 'sage', 'sage'])
})

it('montre tous les tissus quand il y en a trop', () => {
  const coupons = listCoupons([{ ...COTTON, stock: { sage: 40 } }, SILK])

  expect(coupons).toHaveLength(SHELF_PLACES)
  expect(new Set(coupons.map(({ fabric }) => fabric))).toEqual(new Set(['cotton', 'silk']))
})

it('donne une place différente à chaque coupon', () => {
  const places = Array.from({ length: SHELF_PLACES }, (_, index) => JSON.stringify(getPlace(index)))

  expect(new Set(places).size).toBe(SHELF_PLACES)
})
