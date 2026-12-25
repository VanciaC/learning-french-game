import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { AuthContext } from '../../auth/AuthContext'
import VillagePage from './VillagePage'

const QUEST = {
  id: 1,
  title: 'Synthèse express',
  description: 'Rédige une synthèse.',
  skill: 'Synthèse',
  place: 'gazette',
  rewardCoins: 150,
  completed: false,
  hasExercises: false,
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function mockApi() {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const isComplete = String(url).endsWith('/complete')
    return new Response(JSON.stringify(isComplete ? { coinsEarned: 150, coins: 170 } : [QUEST]))
  })
}

function renderVillage(updateCoins = vi.fn()) {
  render(
    <AuthContext
      value={{ user: null, loading: false, signIn: vi.fn(), signOut: vi.fn(), updateCoins }}
    >
      <MemoryRouter>
        <VillagePage />
      </MemoryRouter>
    </AuthContext>,
  )
}

it('affiche la quête du lieu choisi', async () => {
  mockApi()
  renderVillage()

  fireEvent.click(await screen.findByRole('button', { name: 'La gazette, quête du jour' }))

  expect(screen.getByRole('heading', { name: 'Synthèse express' })).toBeInTheDocument()
  expect(screen.getByText(/150 sous/)).toBeInTheDocument()
})

it('présente un lieu sans quête', async () => {
  mockApi()
  renderVillage()

  fireEvent.click(screen.getByRole('button', { name: 'Moulin à idées' }))

  expect(screen.getByRole('heading', { name: 'Moulin à idées' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Terminer la quête' })).not.toBeInTheDocument()
  await screen.findByRole('button', { name: 'La gazette, quête du jour' })
})

it('termine une quête et transmet le nouveau solde', async () => {
  mockApi()
  const updateCoins = vi.fn()
  renderVillage(updateCoins)

  fireEvent.click(await screen.findByRole('button', { name: 'La gazette, quête du jour' }))
  fireEvent.click(screen.getByRole('button', { name: 'Terminer la quête' }))

  expect(await screen.findByText('✓ Terminée')).toBeInTheDocument()
  expect(updateCoins).toHaveBeenCalledWith(170)
})

it('affiche un message si l’API ne répond pas', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'))
  renderVillage()

  expect(await screen.findByRole('alert')).toHaveTextContent('Impossible de charger les quêtes')
})

it('ouvre la mercerie quand l’héroïne arrive devant la porte', async () => {
  mockApi()
  renderVillage()

  fireEvent.click(screen.getByRole('button', { name: 'La mercerie' }))

  expect(screen.getByRole('button', { name: 'En chemin…' })).toBeDisabled()

  const door = await screen.findByRole('link', { name: 'Entrer' }, { timeout: 4000 })
  expect(door).toHaveAttribute('href', '/mercerie')
})

it('ressort devant le lieu que l’héroïne vient de quitter', async () => {
  mockApi()
  render(
    <AuthContext
      value={{ user: null, loading: false, signIn: vi.fn(), signOut: vi.fn(), updateCoins: vi.fn() }}
    >
      <MemoryRouter initialEntries={[{ pathname: '/', state: { from: 'shop' } }]}>
        <VillagePage />
      </MemoryRouter>
    </AuthContext>,
  )

  expect(screen.getByRole('heading', { name: 'La mercerie' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Entrer' })).toHaveAttribute('href', '/mercerie')
  await screen.findByRole('button', { name: 'La gazette, quête du jour' })
})

it('fait entrer sur le pont au lieu de terminer la quête d’un clic', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify([{ ...QUEST, title: 'Les connecteurs', place: 'bridge', hasExercises: true }])),
  )
  renderVillage()

  expect(await screen.findByRole('heading', { name: 'Les connecteurs' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Terminer la quête' })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Entrer' })).toHaveAttribute('href', '/pont')
})
