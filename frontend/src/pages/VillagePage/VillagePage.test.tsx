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
  paidSeriesLeft: 3,
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const NEWCOMER = { learn: false, supply: false, sew: false, sell: false }

function mockApi({ quest = QUEST, tutorial = NEWCOMER } = {}) {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) =>
    new Response(JSON.stringify(String(url).endsWith('/tutorial') ? tutorial : [quest])),
  )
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

  fireEvent.click(await screen.findByRole('button', { name: 'La gazette, encore 3 séries payées' }))

  expect(screen.getByRole('heading', { name: 'Synthèse express' })).toBeInTheDocument()
  expect(screen.getByText(/150 sous/)).toBeInTheDocument()
})

it('laisse l’habitant demander de l’aide, par le prénom du personnage', async () => {
  mockApi()
  renderVillage()

  fireEvent.click(await screen.findByRole('button', { name: 'La gazette, encore 3 séries payées' }))

  expect(screen.getByText('Solange')).toBeInTheDocument()
  expect(screen.getByText(/vite, on boucle ce soir/)).toBeInTheDocument()
  expect(screen.queryByText(/\{name\}/)).not.toBeInTheDocument()
})

it('présente un lieu sans quête', async () => {
  mockApi()
  renderVillage()

  fireEvent.click(screen.getByRole('button', { name: 'Moulin à idées' }))

  expect(screen.getByRole('heading', { name: 'Moulin à idées' })).toBeInTheDocument()
  await screen.findByRole('button', { name: 'La gazette, encore 3 séries payées' })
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
  await screen.findByRole('button', { name: 'La gazette, encore 3 séries payées' })
})

it('fait entrer sur le pont pour jouer sa quête', async () => {
  mockApi({ quest: { ...QUEST, title: 'Les connecteurs', place: 'bridge' } })
  renderVillage()

  expect(await screen.findByRole('heading', { name: 'Les connecteurs' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Entrer' })).toHaveAttribute('href', '/pont')
})

it('montre la première étape à une nouvelle tête', async () => {
  mockApi()
  renderVillage()

  const star = await screen.findByRole('button', { name: 'Premiers pas, étape 1 sur 4' })
  expect(screen.queryByText('Gagne tes premiers sous')).not.toBeInTheDocument()

  fireEvent.click(star)

  expect(screen.getByRole('heading', { name: 'Gagne tes premiers sous' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'M’y conduire' })).not.toBeInTheDocument()
})

it('conduit l’héroïne au lieu de l’étape suivante', async () => {
  mockApi({ tutorial: { ...NEWCOMER, learn: true } })
  renderVillage()

  fireEvent.click(await screen.findByRole('button', { name: 'Premiers pas, étape 2 sur 4' }))
  fireEvent.click(screen.getByRole('button', { name: 'M’y conduire' }))

  expect(screen.getByRole('heading', { name: 'La mercerie' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Achète du tissu et du fil' })).not.toBeInTheDocument()
})

it('range le tutoriel quand tout est fait, mais garde l’aide', async () => {
  mockApi({ tutorial: { learn: true, supply: true, sew: true, sell: true } })
  renderVillage()

  await screen.findByRole('button', { name: 'La gazette, encore 3 séries payées' })

  expect(screen.queryByRole('button', { name: /Premiers pas/ })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Comment marche le village' })).toBeInTheDocument()
})

it('laisse jouer même si le tutoriel ne charge pas', async () => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) =>
    String(url).endsWith('/tutorial') ? new Response('', { status: 500 }) : new Response(JSON.stringify([QUEST])),
  )
  renderVillage()

  expect(await screen.findByRole('button', { name: 'La gazette, encore 3 séries payées' })).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('fait parler l’habitante du lieu', async () => {
  mockApi()
  renderVillage()

  fireEvent.click(await screen.findByRole('button', { name: 'La gazette, encore 3 séries payées' }))

  expect(screen.getByRole('figure')).toHaveTextContent('Solange')
})

it('ferme un lieu après les trois séries du jour, mais laisse entrer de nuit', async () => {
  mockApi({ quest: { ...QUEST, place: 'bridge', paidSeriesLeft: 0 } })
  renderVillage()

  expect(await screen.findByRole('button', { name: 'Pont des connecteurs, fini pour aujourd’hui' })).toBeInTheDocument()
  expect(await screen.findByRole('button', { name: 'Fermé jusqu’à demain' })).toBeDisabled()
  expect(screen.getByText(/Le pont rouvre demain matin/)).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Entrer' })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Clouer à la lanterne' })).toHaveAttribute('href', '/pont')
})
