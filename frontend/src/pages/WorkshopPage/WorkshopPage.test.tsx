import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { AuthContext } from '../../auth/AuthContext'
import WorkshopPage from './WorkshopPage'

const RUG = {
  id: 12,
  code: 'rug',
  category: 'decor',
  name: 'Tapis au crochet',
  effect: 'Doux sous les pieds',
  description: 'Un grand tapis ovale.',
  price: 680,
  owned: false,
  placed: false,
}

const SCISSORS = {
  ...RUG,
  id: 4,
  code: 'scissors',
  category: 'tool',
  name: 'Ciseaux de tailleur',
  price: 460,
  owned: true,
  placed: true,
}

const SHELF = { ...SCISSORS, id: 5, code: 'shelf', name: 'Étagère à tissus' }
const MACHINE = { ...SCISSORS, id: 6, code: 'machine', name: 'Machine à coudre', owned: false, placed: false }

const COTTON = {
  id: 2,
  code: 'cotton',
  type: 'fabric',
  name: 'Coton',
  description: '',
  price: 20,
  resalePrice: 10,
  lockedBy: null,
  stock: { sage: 3 },
  extraSpools: 0,
}

const THEMES = [
  { place: 'bridge', theme: 'cause', state: 'known', rate: 90, answersLeft: 0 },
  { place: 'bridge', theme: 'concession', state: 'weak', rate: 45, answersLeft: 0 },
  { place: 'mill', theme: 'flaw', state: 'new', rate: 0, answersLeft: 3 },
]

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function mockApi(items: object[] = [RUG, SCISSORS]) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, options) => {
    const path = String(url)
    if (path.endsWith('/buy')) return new Response(JSON.stringify({ coins: 20 }))
    if (path.endsWith('/workshop')) return new Response(JSON.stringify({ wallpaper: 'cream' }))
    if (options?.method === 'PATCH') return new Response(JSON.stringify({ placed: false }))
    if (path.endsWith('/materials')) {
      return new Response(JSON.stringify({ capacities: { fabric: 30, thread: 4, button: 1 }, materials: [COTTON] }))
    }
    if (path.endsWith('/creations')) return new Response(JSON.stringify({ capacity: 1, clients: 0, coinsBeforeNextClient: 100, creations: [] }))
    if (path.endsWith('/patterns')) return new Response('[]')
    if (path.endsWith('/progress')) return new Response(JSON.stringify(THEMES))
    return new Response(JSON.stringify(items))
  })
}

function renderWorkshop(coins: number, updateCoins = vi.fn()) {
  const user = { id: 1, email: 'joueuse@example.com', coins, hero: null }

  render(
    <AuthContext value={{ user, loading: false, signIn: vi.fn(), signOut: vi.fn(), updateCoins, updateHero: vi.fn() }}>
      <MemoryRouter>
        <WorkshopPage />
      </MemoryRouter>
    </AuthContext>,
  )
}

it('achète une décoration et la pose dans la pièce', async () => {
  mockApi()
  const updateCoins = vi.fn()
  renderWorkshop(700, updateCoins)

  fireEvent.click(await screen.findByRole('button', { name: 'Acheter : Tapis au crochet, 680 sous' }))

  expect(await screen.findByRole('img', { name: 'Tapis au crochet' })).toBeInTheDocument()
  expect(updateCoins).toHaveBeenCalledWith(20)
})

it('bloque l’achat s’il manque des sous', async () => {
  mockApi()
  renderWorkshop(100)

  expect(
    await screen.findByRole('button', { name: 'Acheter : Tapis au crochet, 680 sous' }),
  ).toBeDisabled()
})

it('range un outil acheté à la mercerie', async () => {
  mockApi()
  renderWorkshop(0)

  expect(await screen.findByRole('img', { name: 'Ciseaux de tailleur' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Matériel' }))
  fireEvent.click(screen.getByRole('button', { name: 'Ranger : Ciseaux de tailleur' }))

  expect(await screen.findByRole('button', { name: 'Poser : Ciseaux de tailleur' })).toBeInTheDocument()
  expect(screen.queryByRole('img', { name: 'Ciseaux de tailleur' })).not.toBeInTheDocument()
})

it('retient le papier peint choisi', async () => {
  const fetchMock = mockApi()
  renderWorkshop(0)
  await screen.findByRole('img', { name: 'Ciseaux de tailleur' })

  fireEvent.click(screen.getByRole('button', { name: 'Sauge' }))

  expect(await screen.findByRole('button', { name: 'Sauge', pressed: true })).toBeInTheDocument()
  expect(fetchMock).toHaveBeenLastCalledWith(
    '/api/me/workshop',
    expect.objectContaining({ body: JSON.stringify({ wallpaper: 'sage' }) }),
  )
})

it('ouvre la réserve en cliquant sur l’étagère', async () => {
  mockApi([SHELF])
  renderWorkshop(0)

  fireEvent.click(await screen.findByRole('button', { name: 'Étagère à tissus : ouvrir la réserve' }))

  expect(await screen.findByText('Place prise : 3 / 30')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Réserve', pressed: true })).toBeInTheDocument()
})

it('ouvre la couture avec la vieille machine, avant d’acheter la nouvelle', async () => {
  mockApi([MACHINE])
  renderWorkshop(0)

  fireEvent.click(await screen.findByRole('button', { name: 'Vieille machine à coudre : ouvrir la couture' }))

  expect(screen.getByRole('button', { name: 'Couture', pressed: true })).toBeInTheDocument()
})

it('remplace la vieille machine par la nouvelle', async () => {
  mockApi([{ ...MACHINE, owned: true, placed: true }])
  renderWorkshop(0)

  expect(await screen.findByRole('button', { name: 'Machine à coudre : ouvrir la couture' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Vieille machine/ })).not.toBeInTheDocument()
})

it('quitte la couture par un onglet ou par le bouton de retour, et relit le stock', async () => {
  const fetchMock = mockApi([MACHINE])
  const countMaterialCalls = () => fetchMock.mock.calls.filter(([url]) => String(url).endsWith('/materials')).length
  renderWorkshop(0)

  fireEvent.click(await screen.findByRole('button', { name: 'Couture' }))
  const before = countMaterialCalls()
  fireEvent.click(screen.getByRole('button', { name: 'Réserve' }))
  expect(await screen.findByText('Place prise : 3 / 30')).toBeInTheDocument()
  expect(countMaterialCalls()).toBe(before + 1)

  fireEvent.click(screen.getByRole('button', { name: 'Couture' }))
  fireEvent.click(screen.getByRole('button', { name: '← Atelier' }))
  expect(await screen.findByRole('button', { name: /Vieille machine/ })).toBeInTheDocument()
})

it('ne propose que les papiers peints gratuits ou achetés', async () => {
  const sky = { ...RUG, id: 31, code: 'sky', category: 'wallpaper', name: 'Ciel', owned: true }
  mockApi([sky, { ...sky, id: 32, code: 'night', name: 'Nuit étoilée', owned: false }])
  renderWorkshop(0)

  expect(await screen.findByRole('button', { name: 'Ciel' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Crème' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Nuit étoilée' })).not.toBeInTheDocument()
})

it('ouvre le carnet, et montre les thèmes de la catégorie choisie', async () => {
  mockApi()
  Element.prototype.scrollIntoView = vi.fn()
  renderWorkshop(0)

  fireEvent.click(screen.getByRole('button', { name: 'Carnet' }))

  expect(await screen.findByText('1 thème sur 3')).toBeInTheDocument()
  expect(screen.getByText('À reprendre, 45 %')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'S’entraîner au pont' })).toHaveAttribute('href', '/pont')

  fireEvent.click(screen.getByRole('button', { name: /^Essai/ }))

  expect(screen.getByText('Pas encore vu')).toBeInTheDocument()
  expect(screen.queryByText('À reprendre, 45 %')).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'S’entraîner au moulin' })).toHaveAttribute('href', '/moulin')
})
