import { expect, it } from 'vitest'
import type { SavedWord } from '../types/SavedWord'
import { findExpression } from './highlight'
import { filterWords, listPlaces, NO_FILTER, type WordFilter } from './wordFilter'

const WORDS = [
  { text: 'épée', nature: 'nom féminin', known: false, place: 'library' },
  { text: 'œuvre', nature: 'nom féminin', known: true, place: null },
  { text: 'broyer du noir', nature: 'expression', known: false, place: 'cafe' },
  { text: 'chou blanc', nature: null, known: true, place: 'cafe' },
  { text: 'chemin de fer', nature: 'nom masculin', known: true, place: null },
  { text: 'bien que', nature: 'connecteur', known: false, place: 'bridge' },
] as SavedWord[]

const getTexts = (filter: Partial<WordFilter>) => filterWords(WORDS, { ...NO_FILTER, ...filter }).map(({ text }) => text)

it('cherche sans se soucier des accents', () => {
  expect(getTexts({ search: 'EPEE' })).toEqual(['épée'])
  expect(getTexts({ search: 'oeu' })).toEqual(['œuvre'])
})

it('sépare le vocabulaire des expressions', () => {
  expect(getTexts({ kind: 'expression' })).toEqual(['broyer du noir', 'chou blanc'])
  expect(getTexts({ kind: 'vocabulary' })).toEqual(['épée', 'œuvre', 'chemin de fer'])
})

it('range les connecteurs à part', () => {
  expect(getTexts({ kind: 'connector' })).toEqual(['bien que'])
})

it('combine les filtres', () => {
  expect(getTexts({ kind: 'expression', state: 'known' })).toEqual(['chou blanc'])
  expect(getTexts({ place: 'cafe', state: 'review' })).toEqual(['broyer du noir'])
})

it('ne propose que les lieux où un mot a été gardé', () => {
  expect(listPlaces(WORDS)).toEqual(['library', 'cafe', 'bridge'])
})

it('surligne le mot dans sa phrase', () => {
  expect(findExpression('L’Enjeu est grand.', 'enjeu')).toEqual(['L’', 'Enjeu', ' est grand.'])
  expect(findExpression('Il broie du noir.', 'broyer du noir')).toEqual(['Il broie du noir.', '', ''])
})
