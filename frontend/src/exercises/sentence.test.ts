import { expect, it } from 'vitest'
import { getCorrectedSentence, parseSentence } from './sentence'

it('coupe une phrase à trou', () => {
  expect(parseSentence('Il pleut, ___ je reste.')).toEqual({ before: 'Il pleut, ', expression: null, hasGap: true, after: ' je reste.' })
})

it('repère l’expression entre étoiles', () => {
  expect(parseSentence('Il *a ri jaune*.')).toEqual({ before: 'Il ', expression: 'a ri jaune', hasGap: false, after: '.' })
})

it('écrit la correction selon le type de phrase', () => {
  expect(getCorrectedSentence('Il pleut, ___ je reste.', 'donc')).toBe('Il pleut, donc je reste.')
  expect(getCorrectedSentence('Il *a ri jaune*.', 'rire pour cacher sa gêne')).toBe('« a ri jaune » : rire pour cacher sa gêne')
  expect(getCorrectedSentence('Quel est le ton ?', 'Ironique')).toBe('Quel est le ton ? Ironique')
})
