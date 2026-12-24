import { expect, it } from 'vitest'
import { countMissed, getScore, isBotched } from './score'

it('donne une note sur 100', () => {
  expect(getScore(0.856, false)).toBe(86)
})

it('reste sous 50 après une grosse erreur', () => {
  expect(getScore(0.95, true)).toBe(49)
  expect(getScore(0.2, true)).toBe(20)
})

it('ne descend jamais sous 50 avec des petites erreurs', () => {
  expect(getScore(0.3, false)).toBe(50)
})

it('pardonne quelques ratés, mais pas près d’un tiers', () => {
  expect(isBotched(2, 10)).toBe(false)
  expect(isBotched(3, 10)).toBe(true)
})

it('compte les gestes ratés et les gestes oubliés', () => {
  expect(countMissed([1, 0, 0.4], 5)).toBe(3)
})
