import { expect, it } from 'vitest'
import { matchExpression } from './matchExpression'
import { getWords } from './text'

const LEMMAS: Record<string, string[]> = { broie: ['broyer'], mis: ['mettre'], mâche: ['mâcher'], est: ['être'], vend: ['vendre'] }

function match(title: string, sentence: string) {
  return matchExpression(getWords(title), getWords(sentence).map((text) => ({ text, lemmas: LEMMAS[text] ?? [] })))
}

it.each([
  ['broyer du noir', 'Depuis hier, il broie du noir.', [3, 4, 5]],
  ['mettre de l’eau dans son vin', 'J’ai mis un peu d’eau dans mon vin.', null],
  ['ne pas mâcher ses mots', 'Elle ne mâche pas ses mots.', [2, 4, 5]],
  ['être aux anges', 'Elle semble aux anges.', [2, 3]],
  ['broyer du noir', 'Il porte du noir.', null],
  ['se vendre', 'Il vend son vélo.', null],
])('cherche « %s » dans « %s »', (title, sentence, positions) => {
  expect(match(title, sentence)).toEqual(positions)
})
