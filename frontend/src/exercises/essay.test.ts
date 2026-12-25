import { expect, it } from 'vitest'
import { countWords } from './essay'

it('compte les mots comme au DALF, entre deux espaces', () => {
  expect(countWords('C’est-à-dire qu’il faut  choisir !')).toBe(4)
  expect(countWords('« Oui », dit-elle : 12 fois.')).toBe(4)
  expect(countWords('   ')).toBe(0)
})
