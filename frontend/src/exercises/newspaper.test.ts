import { expect, it } from 'vitest'
import { parseArticle } from './newspaper'

it('sépare le titre, la signature et les paragraphes d’un article', () => {
  expect(parseArticle('La plage est pleine\nTribune, par Yann\nPremier.\nSecond.')).toEqual({
    headline: 'La plage est pleine',
    byline: 'Tribune, par Yann',
    paragraphs: ['Premier.', 'Second.'],
  })
})
