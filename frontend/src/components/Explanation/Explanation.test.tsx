import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import type { SeriesExercise } from '../../types/Series'
import Explanation from './Explanation'

const EXERCISE: SeriesExercise = {
  id: 1,
  theme: 'work',
  sentence: 'Une ___ d’infirmiers',
  choices: ['pénurie', 'affluence'],
  isNew: true,
  answer: 'pénurie',
  correct: true,
  solution: 'pénurie',
  explanation: 'Un manque grave.\n✗ affluence\u00a0: une foule de gens',
  source: 'https://www.cnrtl.fr/definition/p%C3%A9nurie',
  place: 'market',
  document: null,
  ideasNeeded: null,
  minWords: null,
  ideas: null,
}

it('says what the other answers mean', () => {
  render(<Explanation exercise={EXERCISE} />)

  expect(screen.getByText('Un manque grave.')).toBeInTheDocument()
  expect(screen.getByText('affluence')).toBeInTheDocument()
  expect(screen.getByText('une foule de gens')).toBeInTheDocument()
})

it('stays a simple text when nothing is said about the others', () => {
  const { container } = render(<Explanation exercise={{ ...EXERCISE, explanation: 'Un manque grave.' }} />)

  expect(container.querySelector('.explanation-others')).not.toBeInTheDocument()
})
