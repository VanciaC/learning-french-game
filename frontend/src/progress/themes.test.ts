import { expect, it } from 'vitest'
import type { ThemeProgress } from '../types/Progress'
import { CHAPTER_GROUPS, FIRST_CHAPTER } from './chapters'
import { countStates, describeState, findNextTheme, getChapterThemes } from './themes'

const theme = (code: string, state: ThemeProgress['state'], rate = 0, answersLeft = 0): ThemeProgress =>
  ({ place: 'bridge', theme: code, state, rate, answersLeft })

const THEMES = [
  theme('cause', 'known', 90),
  theme('goal', 'new', 0, 3),
  theme('time', 'weak', 60),
  theme('concession', 'weak', 40),
  { ...theme('concession', 'known', 100), place: 'mill' as const },
]

it('met d’abord ce qui est à reprendre, et seulement les thèmes de la catégorie', () => {
  const codes = getChapterThemes(THEMES, FIRST_CHAPTER).map(({ theme }) => theme)

  expect(codes).toEqual(['concession', 'time', 'goal', 'cause'])
})

it('compte les thèmes par état', () => {
  expect(countStates(THEMES)).toEqual({ known: 2, weak: 2, new: 1 })
})

it('propose le thème le plus raté, et rien quand tout est su', () => {
  expect(findNextTheme(getChapterThemes(THEMES, FIRST_CHAPTER))?.theme).toBe('concession')
  expect(findNextTheme([theme('cause', 'known', 90)])).toBeUndefined()
})

it('dit où en est chaque thème', () => {
  expect(describeState(theme('cause', 'known', 90))).toBe('✓ Su, 90 %')
  expect(describeState(theme('cause', 'weak', 40))).toBe('À reprendre, 40 %')
  expect(describeState(theme('cause', 'new', 0, 3))).toBe('Pas encore vu')
  expect(describeState(theme('cause', 'new', 100, 1))).toBe('Encore 1 réponse')
})

it('range une seule fois chaque lieu de français', () => {
  const places = CHAPTER_GROUPS.flatMap(({ chapters }) => chapters.map(({ placeId }) => placeId))

  expect(new Set(places).size).toBe(8)
  expect(places).toHaveLength(8)
})
