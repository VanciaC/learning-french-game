import { expect, it } from 'vitest'
import { getSeam } from './seam'

it('retourne la ligne une fois sur deux', () => {
  const left = getSeam('skirt', () => 0)
  const right = getSeam('skirt', () => 0.9)

  expect(right.getX(200)).not.toBe(0)
  expect(left.getX(200)).toBeCloseTo(-right.getX(200))
})
