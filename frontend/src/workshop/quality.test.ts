import { expect, it } from 'vitest'
import { getQualityLevel } from './quality'

it.each([
  [100, 'masterpiece'],
  [90, 'masterpiece'],
  [89, 'great'],
  [80, 'great'],
  [79, 'good'],
  [65, 'good'],
  [64, 'wearable'],
  [50, 'wearable'],
  [49, 'wonky'],
  [35, 'wonky'],
  [34, 'botched'],
  [20, 'botched'],
  [19, 'disaster'],
  [0, 'disaster'],
])('classe une qualité de %i %% dans « %s »', (quality, code) => {
  expect(getQualityLevel(quality).code).toBe(code)
})
