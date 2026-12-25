import { expect, it } from 'vitest'
import type { Garment } from '../types/Sewing'
import { getDifficulty, getLevel, RANDOM_TEMPOS } from './difficulty'

const SHIRT: Garment = {
  pattern: 'shirt',
  fabric: 'linen',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
}

const getSettings = (garment: Partial<Garment>, hasTool = false) =>
  getDifficulty({ garment: { ...SHIRT, ...garment }, hasTool })

it('rétrécit la zone pour un vêtement plus difficile', () => {
  expect(getSettings({ pattern: 'scrunchie' }).margin).toBeGreaterThan(getSettings({}).margin)
  expect(getSettings({ pattern: 'coat' }).margin).toBeLessThan(getSettings({}).margin)
})

it('va plus vite et pardonne moins en soie qu’en coton', () => {
  const cotton = getSettings({ fabric: 'cotton' })
  const silk = getSettings({ fabric: 'silk' })

  expect(silk.tempo).toBeGreaterThan(cotton.tempo)
  expect(silk.margin).toBeLessThan(cotton.margin)
})

it('rend un manteau en soie plus facile avec l’outil que sans', () => {
  const garment = { pattern: 'coat', fabric: 'silk' }

  expect(getSettings(garment, true).margin).toBeGreaterThan(getSettings(garment).margin)
  expect(getSettings(garment, true).tempo).toBeLessThan(getSettings(garment).tempo)
})

const FABRICS = ['cotton', 'linen', 'merino', 'silk']
const PATTERNS = [
  'scrunchie', 'beanie', 'collar', 'scarf', 'tote', 'skirt',
  'cushion', 'cardigan', 'shirt', 'blanket', 'dress', 'coat',
]

it('devient plus dur du coton à la soie, pour chaque vêtement', () => {
  for (const pattern of PATTERNS) {
    const levels = FABRICS.map((fabric) => getLevel({ garment: { ...SHIRT, pattern, fabric }, hasTool: false }))

    for (let index = 1; index < levels.length; index++) expect(levels[index]).toBeGreaterThan(levels[index - 1])
  }
})

it('devient plus dur du chouchou au manteau, pour chaque tissu', () => {
  for (const fabric of FABRICS) {
    const levels = PATTERNS.map((pattern) => getLevel({ garment: { ...SHIRT, pattern, fabric }, hasTool: false }))

    expect(levels).toEqual([...levels].sort((a, b) => a - b))
    expect(levels.at(-1)).toBeGreaterThan(levels[0])
  }
})

it('descend d’au moins un niveau avec l’outil', () => {
  for (const pattern of PATTERNS) {
    for (const fabric of FABRICS) {
      const garment = { ...SHIRT, pattern, fabric }

      expect(getLevel({ garment, hasTool: true })).toBeLessThanOrEqual(getLevel({ garment, hasTool: false }) - 1)
    }
  }
})

it('n’efface pas la difficulté avec l’outil : un tissu plus dur le reste', () => {
  for (const pattern of PATTERNS) {
    const silkWithTool = getSettings({ pattern, fabric: 'silk' }, true)
    const cotton = getSettings({ pattern, fabric: 'cotton' })

    expect(silkWithTool.margin).toBeLessThan(cotton.margin)
    expect(silkWithTool.tempo).toBeGreaterThan(cotton.tempo)
  }
})

it('garde le hasard plus petit que l’écart entre deux tissus', () => {
  const tempos = FABRICS.map((fabric) => getSettings({ fabric }).tempo)
  const slowest = Math.min(...RANDOM_TEMPOS)
  const fastest = Math.max(...RANDOM_TEMPOS)

  for (let index = 1; index < tempos.length; index++) {
    expect(tempos[index] * slowest).toBeGreaterThan(tempos[index - 1] * fastest)
  }
})
