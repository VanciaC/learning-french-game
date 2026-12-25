import { expect, it } from 'vitest'
import { parseTurn, splitSentences } from './transcript'

it('sépare le nom de ce qui est dit, même s’il y a un autre deux-points', () => {
  expect(parseTurn('Mme Roche\u00a0: Je dis\u00a0: non.')).toEqual({ speaker: 'Mme Roche', text: 'Je dis\u00a0: non.' })
})

it('garde un texte sans nom', () => {
  expect(parseTurn('Musique douce.')).toEqual({ speaker: '', text: 'Musique douce.' })
})

it('coupe entre les phrases, pas avant un point d’interrogation', () => {
  expect(splitSentences('Franchement, oui. Et vous\u00a0? Moi aussi… un peu.')).toEqual([
    'Franchement, oui.',
    'Et vous\u00a0?',
    'Moi aussi… un peu.',
  ])
})
