import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter, type InitialEntry } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import type { Day } from '../../types/Day'
import VillagePage from './VillagePage'

const QUEST = {
  id: 1,
  title: 'Synthèse express',
  description: 'Rédige une synthèse.',
  skill: 'Synthèse',
  place: 'gazette',
  rewardCoins: 150,
  nextRewardCoins: 150,
  completed: false,
  paidSeriesLeft: 3,
  paidSeriesPerDay: 3,
}

afterEach(() => {
  cleanup()
  sessionStorage.clear()
  vi.restoreAllMocks()
})

const DAY: Day = { isNight: false, placesLeft: ['bridge', 'market'] }

const NEWCOMER = { learn: false, supply: false, sew: false, sell: false }

function mockApi({ quest = QUEST, tutorial = NEWCOMER, day = DAY } = {}) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const path = String(url)
    if (path.endsWith('/tutorial')) return new Response(JSON.stringify(tutorial))
    if (path.endsWith('/day/end')) return new Response(JSON.stringify({ isNight: true, placesLeft: [] }))

    return new Response(JSON.stringify(path.endsWith('/day') ? day : [quest]))
  })
}

function renderVillage(entry: InitialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <VillagePage />
    </MemoryRouter>,
  )
}

it('affiche la quête du lieu choisi', async () => {
  mockApi()
  renderVillage()

  fireEvent.click(await screen.findByRole('button', { name: 'La gazette, encore 3 séries' }))

  expect(screen.getByRole('heading', { name: 'Synthèse express' })).toBeInTheDocument()
  expect(screen.getByText(/150 sous/)).toBeInTheDocument()
})

it('laisse l’habitant demander de l’aide, par le prénom du personnage', async () => {
  mockApi()
  renderVillage()

  fireEvent.click(await screen.findByRole('button', { name: 'La gazette, encore 3 séries' }))

  expect(screen.getByText('Solange')).toBeInTheDocument()
  expect(screen.getByText(/vite, on boucle ce soir/)).toBeInTheDocument()
  expect(screen.queryByText(/\{name\}/)).not.toBeInTheDocument()
})

it('présente un lieu sans quête', async () => {
  mockApi()
  renderVillage()

  fireEvent.click(screen.getByRole('button', { name: 'Moulin à idées' }))

  expect(screen.getByRole('heading', { name: 'Moulin à idées' })).toBeInTheDocument()
  await screen.findByRole('button', { name: 'La gazette, encore 3 séries' })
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
  await screen.findByRole('button', { name: 'La gazette, encore 3 séries' })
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

  await screen.findByRole('button', { name: 'La gazette, encore 3 séries' })

  expect(screen.queryByRole('button', { name: /Premiers pas/ })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Comment marche le village' })).toBeInTheDocument()
})

it('laisse jouer même si le tutoriel ne charge pas', async () => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) =>
    /tutorial$|day$/.test(String(url)) ? new Response('', { status: 500 }) : new Response(JSON.stringify([QUEST])),
  )
  renderVillage()

  expect(await screen.findByRole('button', { name: 'La gazette, encore 3 séries' })).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('fait parler l’habitante du lieu', async () => {
  mockApi()
  renderVillage()

  fireEvent.click(await screen.findByRole('button', { name: 'La gazette, encore 3 séries' }))

  expect(screen.getByRole('figure')).toHaveTextContent('Solange')
})

it('ferme un lieu après les séries du jour, et dit quand il rouvre', async () => {
  mockApi({ quest: { ...QUEST, place: 'bridge', paidSeriesLeft: 0 } })
  renderVillage()

  expect(await screen.findByRole('button', { name: 'Pont des connecteurs, fini pour aujourd’hui' })).toBeInTheDocument()
  expect(await screen.findByRole('button', { name: 'Fini pour aujourd’hui' })).toBeDisabled()
  expect(screen.getByText(/Le pont rouvre demain matin/)).toBeInTheDocument()
  expect(screen.getByText(/sans limite à la tombée de la nuit/)).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Clouer à la lanterne' })).not.toBeInTheDocument()
})

it('dit quels lieux il reste avant la nuit', async () => {
  mockApi()
  renderVillage()

  expect(await screen.findByRole('button', { name: 'Encore 2 lieux avant la nuit' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Laisser tomber la nuit' })).not.toBeInTheDocument()

  const places = within(screen.getByRole('list', { name: 'Lieux de la tournée', hidden: true }))
  fireEvent.click(places.getByRole('button', { name: 'Marché aux mots', hidden: true }))
  expect(screen.getByRole('heading', { name: 'Marché aux mots' })).toBeInTheDocument()
})

it('garde l’examen du jour ouvert la nuit', async () => {
  mockApi({
    quest: { ...QUEST, place: 'academy', paidSeriesLeft: 1, paidSeriesPerDay: 1 },
    day: { isNight: true, placesLeft: [] },
  })
  renderVillage()

  fireEvent.click(await screen.findByRole('button', { name: 'L’académie, examen du jour' }))

  expect(screen.getByText('Un examen par jour, payé en entier')).toBeInTheDocument()
})

it('laisse tomber la nuit quand la tournée est finie', async () => {
  const fetchMock = mockApi({ quest: { ...QUEST, place: 'bridge' }, day: { isNight: false, placesLeft: [] } })
  const { container } = renderVillage()

  fireEvent.click(await screen.findByRole('button', { name: 'Laisser tomber la nuit' }))

  // Lucette prévient d'abord : rien n'est encore décidé.
  const closing = within(screen.getByRole('dialog', { name: 'La mercerie va fermer' }))
  expect(closing.getByRole('link', { name: 'Passer à la mercerie' })).toHaveAttribute('href', '/mercerie')
  expect(fetchMock).not.toHaveBeenCalledWith('/api/courses/fr-c1/day/end', expect.anything())
  fireEvent.click(closing.getByRole('button', { name: 'J’ai tout, bonne nuit' }))
  expect(screen.queryByRole('dialog', { name: 'La mercerie va fermer' })).not.toBeInTheDocument()

  expect(await screen.findByRole('button', { name: 'C’est la nuit' })).toBeInTheDocument()
  expect(fetchMock).toHaveBeenCalledWith('/api/courses/fr-c1/day/end', expect.objectContaining({ method: 'POST' }))
  expect(container.querySelector('.village-night')).toHaveClass('village-night-falling')
  expect(screen.getByRole('link', { name: 'Clouer à la lanterne' })).toHaveAttribute('href', '/pont')

  // La mercerie dort, mais elle a une sonnette.
  fireEvent.click(screen.getByRole('button', { name: 'La mercerie, sonnette de nuit' }))
  expect(await screen.findByRole('link', { name: 'Sonner à la porte' })).toHaveAttribute('href', '/mercerie')
})

it('laisse le temps de réfléchir avant la nuit', async () => {
  const fetchMock = mockApi({ quest: { ...QUEST, place: 'bridge' }, day: { isNight: false, placesLeft: [] } })
  renderVillage()

  fireEvent.click(await screen.findByRole('button', { name: 'Laisser tomber la nuit' }))
  fireEvent.click(screen.getByRole('button', { name: 'Pas tout de suite' }))

  expect(screen.queryByRole('dialog', { name: 'La mercerie va fermer' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Laisser tomber la nuit' })).toBeInTheDocument()
  expect(fetchMock).not.toHaveBeenCalledWith('/api/courses/fr-c1/day/end', expect.anything())
})

it('revient au village de nuit sans rejouer la tombée de la nuit', async () => {
  mockApi({ quest: { ...QUEST, place: 'bridge' }, day: { isNight: true, placesLeft: [] } })
  renderVillage().unmount()
  await vi.waitFor(() => expect(sessionStorage.getItem('lastDay')).toContain('true'))

  const { container } = renderVillage()

  // La nuit est là dès la première image.
  expect(container.querySelector('.village-night')).toBeInTheDocument()
  expect(container.querySelector('.village-night-falling')).not.toBeInTheDocument()
  expect(await screen.findByRole('link', { name: 'Clouer à la lanterne' })).toBeInTheDocument()
})
