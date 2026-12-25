import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { SeriesExercise } from '../../types/Series'
import EssayReview from './EssayReview'

const ESSAY = {
  id: 1,
  theme: 'essay',
  sentence: 'Écris au journal.',
  choices: [],
  answer: 'Mon avis.',
  correct: false,
  solution: 'Premier paragraphe.\n\nSecond paragraphe.',
  explanation: 'Le plan avance.',
  source: 'https://exemple.fr',
  place: 'academy',
  document: null,
  ideasNeeded: 1,
  minWords: 250,
  ideas: [{ label: 'le ton', found: false }, { label: 'le plan', found: false }],
} as unknown as SeriesExercise

afterEach(cleanup)

it('se valide à la main, une fois assez de critères cochés', () => {
  const onClaim = vi.fn()
  render(<EssayReview exercise={ESSAY} busy={false} onClaim={onClaim} />)

  expect(screen.getByText('À toi de juger')).toBeInTheDocument()
  expect(screen.getByText('Second paragraphe.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Valider mon essai' })).toBeDisabled()

  fireEvent.click(screen.getByLabelText('le plan'))
  fireEvent.click(screen.getByRole('button', { name: 'Valider mon essai' }))
  expect(onClaim).toHaveBeenCalledOnce()
})

it('ne note pas une copie blanche', () => {
  render(<EssayReview exercise={{ ...ESSAY, answer: '(copie blanche)' }} busy={false} onClaim={vi.fn()} />)

  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  expect(screen.getByText('Un essai modèle')).toBeInTheDocument()
})
