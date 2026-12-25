import { expect, it } from 'vitest'
import { getNextStep } from './steps'

it('commence par le français', () => {
  expect(getNextStep({ learn: false, supply: false, sew: false, sell: false })?.placeId).toBe('bridge')
})

it('propose la première étape qui manque, même si une suivante est déjà faite', () => {
  expect(getNextStep({ learn: true, supply: false, sew: true, sell: false })?.id).toBe('supply')
})

it('s’arrête quand tout est fait', () => {
  expect(getNextStep({ learn: true, supply: true, sew: true, sell: true })).toBeUndefined()
})
