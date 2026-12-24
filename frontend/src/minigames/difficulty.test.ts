import { expect, it } from 'vitest'
import type { Garment } from '../types/Sewing'
import { getDifficulty } from './difficulty'

const SHIRT: Garment = {
  pattern: 'shirt',
  fabric: 'linen',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
}

const getLevel = (garment: Partial<Garment>, hasTool = false) =>
  getDifficulty({ garment: { ...SHIRT, ...garment }, hasTool })

it('rétrécit la zone pour un vêtement plus difficile', () => {
  expect(getLevel({ pattern: 'scrunchie' }).margin).toBeGreaterThan(getLevel({}).margin)
  expect(getLevel({ pattern: 'coat' }).margin).toBeLessThan(getLevel({}).margin)
})

it('va plus vite et pardonne moins en soie qu’en coton', () => {
  const cotton = getLevel({ fabric: 'cotton' })
  const silk = getLevel({ fabric: 'silk' })

  expect(silk.tempo).toBeGreaterThan(cotton.tempo)
  expect(silk.margin).toBeLessThan(cotton.margin)
})

it('rend un manteau en soie plus facile avec l’outil qu’une chemise en lin sans outil', () => {
  const coat = getLevel({ pattern: 'coat', fabric: 'silk' }, true)

  expect(coat.margin).toBeGreaterThan(getLevel({}).margin)
  expect(coat.tempo).toBeLessThan(getLevel({}).tempo)
})

it('garde un écart entre deux vêtements même avec l’outil', () => {
  expect(getLevel({ pattern: 'coat' }, true).margin).toBeLessThan(getLevel({ pattern: 'scrunchie' }, true).margin)
})
