import { expect, it } from 'vitest'
import { getFlaws } from './flaws'

it('ne laisse pas de trace quand tout est propre', () => {
  expect(getFlaws({ steps: ['cutting', 'stitching'], scores: [100, 70] })).toEqual([])
})

it('laisse une trace plus grosse quand la note est très basse', () => {
  expect(getFlaws({ steps: ['cutting', 'stitching', 'ironing'], scores: [69, 90, 12] })).toEqual([
    { step: 'cutting', isBig: false },
    { step: 'ironing', isBig: true },
  ])
})

it('ignore les étapes pas encore faites', () => {
  expect(getFlaws({ steps: ['cutting', 'stitching'], scores: [30] })).toEqual([{ step: 'cutting', isBig: true }])
})
