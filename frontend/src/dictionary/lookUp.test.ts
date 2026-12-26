import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { getBucketNumber } from './buckets'
import { lookUp } from './lookUp'

const WORDS = {
  entries: {
    'broyer du noir': [['expression', ['Être triste.']]],
    noir: [['adjectif', ['De la couleur du charbon.']]],
    broyer: [['verbe', ['Réduire en poudre.']]],
    eau: [['nom féminin', ['Liquide incolore.']]],
  },
  forms: { broie: ['broyer'] },
  expressions: { noir: ['broyer du noir'], broyer: ['broyer du noir'] },
}

const getTitles = async (text: string, sentence = text) => (await lookUp(text, sentence)).map(({ title }) => title)

beforeEach(() => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(JSON.stringify(WORDS)))
})
afterEach(() => vi.restoreAllMocks())

it('trouve l’expression à partir d’un seul de ses mots, avant le mot lui-même', async () => {
  expect(await getTitles('noir', 'Depuis hier, il broie du noir.')).toEqual(['broyer du noir', 'noir'])
  expect(await getTitles('noir', 'Il porte un manteau noir.')).toEqual(['noir'])
})

it('ramène un mot à sa forme du dictionnaire', async () => {
  expect(await getTitles('broie', 'Le moulin broie le blé.')).toEqual(['broyer'])
  expect(await getTitles('L’eau,')).toEqual(['eau'])
})

it('ne trouve rien pour un mot inconnu', async () => {
  expect(await getTitles('zblorg')).toEqual([])
})

it('range chaque mot dans le même fichier que le script', () => {
  // Les valeurs viennent de scripts/build-dictionary.py. Si elles changent, tout le dictionnaire devient introuvable.
  expect(['pallier', 'épée', 'broyer du noir'].map(getBucketNumber)).toEqual([5, 387, 32])
})
