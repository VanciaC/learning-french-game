import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import type { SeriesDocument, SeriesExercise } from '../../types/Series'
import EssaySheet from './EssaySheet'

const SUBJECT: SeriesDocument = { title: 'Faut-il lire ?', genre: 'Sujet d’essai', paragraphs: ['On lit moins.'], publication: null, introduction: null }

const QUESTION: SeriesExercise = {
  id: 1,
  theme: 'question',
  sentence: 'Quelle question ?',
  choices: ['La bonne', 'La mauvaise'],
  isNew: true,
  answer: null,
  correct: null,
  solution: null,
  explanation: null,
  source: null,
  place: 'mill',
  document: SUBJECT,
  ideasNeeded: null,
  minWords: null,
  ideas: null,
}

const CONCLUSION: SeriesExercise = {
  ...QUESTION,
  id: 2,
  theme: 'conclusion',
  answer: 'Mes mots',
  solution: 'Le modèle',
  ideas: [{ label: 'tu réponds', found: true }],
}

it('starts with a blank sheet under the subject', () => {
  render(<EssaySheet subject={SUBJECT} exercises={[QUESTION]} />)

  expect(screen.getByRole('heading', { name: 'Faut-il lire ?' })).toBeInTheDocument()
  expect(screen.getByText(/La feuille est blanche/)).toBeInTheDocument()
})

it('writes the expected answer after a wrong choice', () => {
  render(<EssaySheet subject={SUBJECT} exercises={[{ ...QUESTION, answer: 'La mauvaise', correct: false, solution: 'La bonne' }]} />)

  expect(screen.getByText('La question')).toBeInTheDocument()
  expect(screen.getByText('La bonne')).toBeInTheDocument()
  expect(screen.queryByText('La mauvaise')).not.toBeInTheDocument()
})

it('keeps the words of the player when they are right', () => {
  const { rerender } = render(<EssaySheet subject={SUBJECT} exercises={[{ ...CONCLUSION, correct: true }]} />)
  expect(screen.getByText('Mes mots')).toBeInTheDocument()

  rerender(<EssaySheet subject={SUBJECT} exercises={[{ ...CONCLUSION, correct: false }]} />)
  expect(screen.getByText('Le modèle')).toBeInTheDocument()
})
