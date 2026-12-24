import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { GAMES } from '../../minigames/games'
import type { Creation } from '../../types/Sewing'
import StepGame from './StepGame'

/** jsdom ne sait pas dessiner : un bouton remplace la partie et donne 80. */
vi.mock('../MiniGameCanvas/MiniGameCanvas', () => ({
  default: ({ isRunning, onFinish }: { isRunning: boolean; onFinish: (score: number) => void }) =>
    isRunning && <button onClick={() => onFinish(80)}>Finir la partie</button>,
}))

const TOTE: Creation = {
  id: 9,
  pattern: 'tote',
  name: 'Tote bag',
  fabric: 'cotton',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
  steps: ['cutting', 'stitching'],
  scores: [],
  currentStep: 'cutting',
  quality: null,
  materialsValue: 30,
  price: null,
}
const NEXT: Creation = { ...TOTE, currentStep: 'stitching' }

const onNext = vi.fn()

beforeEach(() => {
  render(
    <MemoryRouter>
      <StepGame creation={TOTE} step="cutting" info={GAMES.cutting} tool={undefined} onNext={onNext} />
    </MemoryRouter>,
  )
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('enregistre la note puis passe à l’étape suivante', async () => {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(NEXT)))

  fireEvent.click(screen.getByRole('button', { name: 'C’est parti' }))
  fireEvent.click(screen.getByRole('button', { name: 'Finir la partie' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Continuer' }))

  expect(fetchMock).toHaveBeenCalledWith(
    '/api/me/creations/9/steps',
    expect.objectContaining({ body: JSON.stringify({ step: 'cutting', score: 80 }) }),
  )
  expect(onNext).toHaveBeenCalledWith(NEXT)
})

it('n’enregistre pas un essai', () => {
  const fetchMock = vi.spyOn(globalThis, 'fetch')

  fireEvent.click(screen.getByRole('button', { name: 'M’entraîner d’abord' }))
  fireEvent.click(screen.getByRole('button', { name: 'Finir la partie' }))

  expect(screen.getByText('C’était un essai, il ne compte pas.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'C’est parti' })).toBeInTheDocument()
  expect(fetchMock).not.toHaveBeenCalled()
})

it('propose de réessayer si la note ne part pas', async () => {
  vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(new Response('{}', { status: 500 }))
    .mockResolvedValueOnce(new Response(JSON.stringify(NEXT)))

  fireEvent.click(screen.getByRole('button', { name: 'C’est parti' }))
  fireEvent.click(screen.getByRole('button', { name: 'Finir la partie' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Réessayer' }))

  expect(await screen.findByRole('button', { name: 'Continuer' })).toBeInTheDocument()
})
