import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { AuthContext } from '../../auth/AuthContext'
import type { Series, SeriesExercise } from '../../types/Series'
import BridgePage from './BridgePage'

const QUEST = {
  id: 1,
  title: 'Les connecteurs logiques',
  description: 'Complète 6 phrases.',
  skill: 'Connecteurs logiques',
  place: 'bridge',
  rewardCoins: 20,
  completed: false,
  hasExercises: true,
}

const EXERCISE: SeriesExercise = {
  id: 10,
  sentence: 'Il pleut, ___ je reste ici.',
  choices: ['car', 'donc', 'or', 'pourtant'],
  isNew: true,
  answer: null,
  correct: null,
  solution: null,
  explanation: null,
  source: null,
}

const ANSWERED: SeriesExercise = {
  ...EXERCISE,
  answer: 'car',
  correct: false,
  solution: 'donc',
  explanation: '« Donc » introduit la conséquence.',
  source: 'https://www.dictionnaire-academie.fr/article/A9D3028',
}

const STARTED: Series = { id: 5, finished: false, coinsEarned: null, exercises: [EXERCISE] }
const FINISHED: Series = { id: 5, finished: true, coinsEarned: 0, exercises: [ANSWERED] }

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function renderBridge(savedSeries: Series | null, updateCoins = vi.fn()) {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, options) => {
    if (String(url).endsWith('/quests')) return new Response(JSON.stringify([QUEST]))
    if (String(url).endsWith('/answers')) return new Response(JSON.stringify({ series: FINISHED, paidReviewsLeft: 0, coins: 42 }))

    return new Response(JSON.stringify({
      series: options?.method === 'POST' ? STARTED : savedSeries,
      paidReviewsLeft: 0,
    }))
  })

  render(
    <AuthContext value={{ user: null, loading: false, signIn: vi.fn(), signOut: vi.fn(), updateCoins }}>
      <MemoryRouter>
        <BridgePage />
      </MemoryRouter>
    </AuthContext>,
  )

  return fetchMock
}

it('commence une série quand la joueuse le demande', async () => {
  renderBridge(null)

  fireEvent.click(await screen.findByRole('button', { name: 'Commencer' }))

  expect(await screen.findByText('Phrase 1 sur 1')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'donc' })).toBeEnabled()
})

it('montre les règles avant de commencer, puis les range dans la bulle', async () => {
  renderBridge(null)

  expect(await screen.findByRole('heading', { name: 'Comment jouer' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Comment jouer' })).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Commencer' }))

  const bubble = await screen.findByRole('button', { name: 'Comment jouer' })
  const rules = document.getElementById(bubble.getAttribute('popovertarget')!)
  expect(rules).toHaveAttribute('popover', 'auto')
  expect(rules).toHaveTextContent('Choisis celui qui relie bien les deux idées')
})

it('corrige la réponse, puis montre le résultat', async () => {
  const updateCoins = vi.fn()
  renderBridge(STARTED, updateCoins)

  fireEvent.click(await screen.findByRole('button', { name: 'car' }))

  expect(await screen.findByRole('heading', { name: 'C’était « donc »' })).toBeInTheDocument()
  expect(screen.getByText(ANSWERED.explanation!)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Académie française/ })).toHaveAttribute('href', ANSWERED.source)
  expect(screen.getByRole('button', { name: 'pourtant' })).toBeDisabled()
  expect(updateCoins).toHaveBeenCalledWith(42)

  fireEvent.click(screen.getByRole('button', { name: 'Voir le résultat' }))

  expect(screen.getByRole('heading', { name: '0 / 1' })).toBeInTheDocument()
})

it('montre le tas déjà posé quand on revient sur une série finie', async () => {
  const paid = { ...FINISHED, coinsEarned: 20 }
  renderBridge(paid)

  await screen.findByText('20 sous')
  expect(document.querySelector('.coin-pile')).not.toHaveClass('coin-pile-animated')
})

it('ne demande de nouveaux exercices que si la joueuse clique', async () => {
  const fetchMock = renderBridge(FINISHED)

  const button = await screen.findByRole('button', { name: 'Nouveaux exercices' })
  expect(fetchMock).not.toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ method: 'POST' }))

  fireEvent.click(button)

  expect(await screen.findByText('Phrase 1 sur 1')).toBeInTheDocument()
})

it('explique aussi les bonnes réponses', async () => {
  renderBridge({ ...FINISHED, exercises: [{ ...ANSWERED, answer: 'donc', correct: true }] })

  expect(await screen.findByText('✓ Il pleut, donc je reste ici.')).toBeInTheDocument()
  expect(screen.getByText(ANSWERED.explanation!)).toBeInTheDocument()
})

it('prévient quand les révisions du jour ne sont plus payées', async () => {
  renderBridge({ ...FINISHED, exercises: [{ ...ANSWERED, isNew: false }] })

  expect(await screen.findByText(/les sous reviennent demain/)).toBeInTheDocument()
})

it('ne parle pas de révision après des phrases nouvelles', async () => {
  renderBridge(FINISHED)

  await screen.findByRole('button', { name: 'Nouveaux exercices' })
  expect(screen.queryByText(/les sous reviennent demain/)).not.toBeInTheDocument()
})

it('affiche un message si l’API ne répond pas', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'))
  render(
    <MemoryRouter>
      <BridgePage />
    </MemoryRouter>,
    {
      wrapper: ({ children }) => (
        <AuthContext value={{ user: null, loading: false, signIn: vi.fn(), signOut: vi.fn(), updateCoins: vi.fn() }}>
          {children}
        </AuthContext>
      ),
    },
  )

  expect(await screen.findByRole('alert')).toHaveTextContent('Impossible de charger les exercices')
})
