import { expect, it } from 'vitest'
import { getExits } from './exits'

it('ramène au village, devant le lieu que l’on quitte', () => {
  expect(getExits('/pont')).toEqual([{ path: '/', label: 'Village', from: 'bridge' }])
})

it('relie la mercerie et l’atelier', () => {
  expect(getExits('/mercerie').at(-1)?.path).toBe('/atelier')
  expect(getExits('/atelier').at(-1)?.path).toBe('/mercerie')
})

it('ramène un mini-jeu à l’onglet Vêtements', () => {
  expect(getExits('/atelier/creations/12').at(-1)?.path).toBe('/atelier?coin=vetements')
})

it.each(['/', '/login', '/register'])('n’a rien à quitter sur %s', (path) => {
  expect(getExits(path)).toEqual([])
})
