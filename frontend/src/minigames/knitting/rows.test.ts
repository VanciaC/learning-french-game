import { expect, it } from 'vitest'
import { getRow, SMALLEST_GAP } from './rows'

const getTypes = (draw: number) => getRow('cardigan', () => draw).stitches.map(({ type }) => type)
const getGaps = (draw: number) =>
  getRow('cardigan', () => draw).stitches.map(({ at }, index, all) => at - (all[index - 1]?.at ?? 0))

it('change de motif et de rythme selon le tirage', () => {
  expect(getTypes(0)).not.toEqual(getTypes(0.99))
  expect(getGaps(0)).not.toEqual(getGaps(0.99))
})

it('garde le même rang pour le même tirage', () => {
  expect(getRow('cardigan', () => 0.5)).toEqual(getRow('cardigan', () => 0.5))
})

it('laisse toujours assez de place entre deux mailles', () => {
  for (const draw of [0, 0.3, 0.6, 0.99]) {
    expect(Math.min(...getGaps(draw))).toBeGreaterThanOrEqual(SMALLEST_GAP)
  }
})
