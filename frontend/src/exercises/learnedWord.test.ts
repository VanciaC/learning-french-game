import { expect, it } from 'vitest'
import type { SeriesExercise } from '../types/Series'
import { getLearnedWords } from './learnedWord'

function learn(exercise: Partial<SeriesExercise>) {
  return getLearnedWords({ theme: '', explanation: null, ideasNeeded: null, ...exercise } as SeriesExercise)
}

it('propose le connecteur du pont, puis les autres réponses avec leur sens', () => {
  const words = learn({
    place: 'bridge',
    sentence: '___ le loyer soit élevé, il reste.',
    solution: 'Bien que',
    explanation: '« Bien que » demande le subjonctif.\n✗ Puisque\u00a0: donne une cause déjà connue',
  })

  expect(words).toEqual([
    { text: 'bien que', sentence: 'Bien que le loyer soit élevé, il reste.', lesson: '« Bien que » demande le subjonctif.', nature: 'connecteur', place: 'bridge' },
    { text: 'puisque', sentence: 'puisque', lesson: 'donne une cause déjà connue', nature: 'connecteur', place: 'bridge' },
  ])
})

it.each([
  ['library', 'Dans «\u00a0gommer son accent\u00a0», que veut dire «\u00a0gommer\u00a0»\u00a0?', 'gommer'],
  ['library', 'Que veut dire «\u00a0la tangibilité\u00a0», dans «\u00a0une économie de la tangibilité\u00a0»\u00a0?', 'la tangibilité'],
  ['library', 'Qu’est-ce qu’une «\u00a0épopée\u00a0»\u00a0?', 'épopée'],
  ['radio', 'Que veut-elle dire par «\u00a0double peine\u00a0»\u00a0?', 'double peine'],
  ['stage', '«\u00a0Couper la parole\u00a0» à quelqu’un, c’est…', 'Couper la parole'],
  ['stage', 'Votre ami dit\u00a0: «\u00a0Ça marche.\u00a0» Que veut-il dire\u00a0?', 'Ça marche'],
  ['cafe', 'Il *rit jaune*.', 'rit jaune'],
] as const)('retrouve ce que demande une question (%s, %s)', (place, sentence, text) => {
  expect(learn({ place, sentence, solution: 'Le sens' })).toMatchObject([{ text, lesson: 'Le sens', place }])
})

it.each([
  ['mill', '«\u00a0Les commerces ferment.\u00a0» En début d’essai, c’est…'],
  ['library', 'Pourquoi citer *Stranger Things*\u00a0?'],
  ['library', 'Quelle est la thèse de l’auteur\u00a0?'],
] as const)('ne propose rien quand la question ne porte pas sur un mot (%s)', (place, sentence) => {
  expect(learn({ place, sentence, solution: 'Une réponse' })).toEqual([])
})
