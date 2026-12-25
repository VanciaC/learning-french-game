import { expect, it } from 'vitest'
import { parseTurn } from './transcript'

it('sépare le nom de ce qui est dit, même s’il y a un autre deux-points', () => {
  expect(parseTurn('Mme Roche\u00a0: Je dis\u00a0: non.')).toEqual({ speaker: 'Mme Roche', text: 'Je dis\u00a0: non.' })
})

it('garde un texte sans nom', () => {
  expect(parseTurn('Musique douce.')).toEqual({ speaker: '', text: 'Musique douce.' })
})
