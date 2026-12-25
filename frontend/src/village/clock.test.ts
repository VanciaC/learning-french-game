import { expect, it } from 'vitest'
import { getHandPixels } from './clock'

const at = (hours: number, minutes: number) => new Date(2026, 0, 1, hours, minutes)

it('met les deux aiguilles vers le haut à midi', () => {
  expect(getHandPixels('minute', at(12, 0), 10).at(-1)).toEqual({ x: 0, y: -8 })
  expect(getHandPixels('hour', at(12, 0), 10).at(-1)).toEqual({ x: 0, y: -5 })
})

it('tourne dans le bon sens', () => {
  expect(getHandPixels('minute', at(9, 15), 10).at(-1)).toMatchObject({ x: 9 })
  expect(getHandPixels('hour', at(21, 0), 10).at(-1)).toMatchObject({ x: -5 })
})

it('avance aussi la petite aiguille entre deux heures', () => {
  expect(getHandPixels('hour', at(1, 30), 10).at(-1)).toEqual({ x: 4, y: -4 })
})
