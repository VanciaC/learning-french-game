import { expect, it } from 'vitest'
import { getEmitters } from './ambiences'
import { PARTICLES, type ParticleKind } from './particles'

const area = { x: 100, y: 50, width: 40, height: 60 }
const kinds = Object.keys(PARTICLES) as ParticleKind[]

it.each(kinds)('reste un petit détail, près de sa zone (%s)', (kind) => {
  for (let time = 0; time < 30; time += 0.7) {
    for (const { x, y, width, opacity } of PARTICLES[kind]({ seed: 0.3, time, area })) {
      expect(width).toBeLessThanOrEqual(8)
      expect(opacity).toBeGreaterThanOrEqual(0)
      expect(opacity).toBeLessThanOrEqual(1)
      expect(x).toBeGreaterThan(40)
      expect(x).toBeLessThan(220)
      expect(y).toBeGreaterThan(40)
      expect(y).toBeLessThan(120)
    }
  }
})

it('sort les lucioles la nuit, mais seulement dehors', () => {
  const hasFireflies = (id: 'bridge' | 'library') => getEmitters(id, true).some(({ kind }) => kind === 'firefly')

  expect(hasFireflies('bridge')).toBe(true)
  expect(hasFireflies('library')).toBe(false)
  expect(getEmitters('bridge', false)).not.toContainEqual(expect.objectContaining({ kind: 'firefly' }))
})
