import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter, type InitialEntry } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import VillagePage from './VillagePage'

const QUEST = {
  id: 1,
  title: 'Synthèse express',
  description: 'Rédige une synthèse.',
  skill: 'Synthèse',
  place: 'gazette',
  rewardCoins: 150,
  completed: false,
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function mockApi() {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(JSON.stringify([QUEST])))
}

function renderVillage(entry: InitialEntry = '/') {
  render(
    <MemoryRouter initialEntries={[entry]}>
      <VillagePage />
    </MemoryRouter>,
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
  await screen.findByRole('button', { name: 'La gazette, quête du jour' })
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
  renderVillage({ pathname: '/', state: { from: 'shop' } })

  expect(screen.getByRole('heading', { name: 'La mercerie' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Entrer' })).toHaveAttribute('href', '/mercerie')
  await screen.findByRole('button', { name: 'La gazette, quête du jour' })
})

it('fait entrer sur le pont pour jouer sa quête', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify([{ ...QUEST, title: 'Les connecteurs', place: 'bridge' }])),
  )
  renderVillage()

  expect(await screen.findByRole('heading', { name: 'Les connecteurs' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Entrer' })).toHaveAttribute('href', '/pont')
})
