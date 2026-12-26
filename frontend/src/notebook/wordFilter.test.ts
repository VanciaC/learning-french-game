import { expect, it } from 'vitest'
import type { SavedWord } from '../types/SavedWord'
import { findExpression } from './highlight'
import { filterWords } from './wordFilter'

const WORDS = [{ text: 'épée', known: false }, { text: 'œuvre', known: true }] as SavedWord[]
const getTexts = (...args: Parameters<typeof filterWords>) => filterWords(...args).map(({ text }) => text)

it('cherche sans se soucier des accents', () => {
  expect(getTexts(WORDS, 'all', 'EPEE')).toEqual(['épée'])
  expect(getTexts(WORDS, 'all', 'oeu')).toEqual(['œuvre'])
})

it('sépare les mots sus de ceux à revoir', () => {
  expect(getTexts(WORDS, 'known', '')).toEqual(['œuvre'])
  expect(getTexts(WORDS, 'review', '')).toEqual(['épée'])
})

it('surligne le mot dans sa phrase', () => {
  expect(findExpression('L’Enjeu est grand.', 'enjeu')).toEqual(['L’', 'Enjeu', ' est grand.'])
  expect(findExpression('Il broie du noir.', 'broyer du noir')).toEqual(['Il broie du noir.', '', ''])
})
