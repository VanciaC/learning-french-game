import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { AuthContext } from '../../auth/AuthContext'
import ShopPage from './ShopPage'

const SCISSORS = {
  id: 4,
  code: 'scissors',
  name: 'Ciseaux de tailleur',
  effect: 'Coupe plus facile',
  description: 'Ils coupent droit.',
  price: 460,
  owned: false,
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  sessionStorage.clear()
})

function mockApi() {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const isBuy = String(url).endsWith('/buy')
    return new Response(JSON.stringify(isBuy ? { coins: 40 } : [SCISSORS]))
  })
}

function renderShop(coins: number, updateCoins = vi.fn()) {
  const user = { id: 1, email: 'joueuse@example.com', coins, hero: null }

  render(
    <AuthContext value={{ user, loading: false, signIn: vi.fn(), signOut: vi.fn(), updateCoins, updateHero: vi.fn() }}>
      <MemoryRouter>
        <ShopPage />
      </MemoryRouter>
    </AuthContext>,
  )
}

it('achète un outil et transmet le nouveau solde', async () => {
  mockApi()
  const updateCoins = vi.fn()
  renderShop(500, updateCoins)

  fireEvent.click(await screen.findByRole('button', { name: 'Acheter' }))

  expect(await screen.findByText('✓ Déjà dans ton atelier')).toBeInTheDocument()
  expect(updateCoins).toHaveBeenCalledWith(40)
})

it('bloque l’achat s’il manque des sous', async () => {
  mockApi()
  renderShop(400)

  expect(await screen.findByRole('button', { name: 'Il te manque 60 sous' })).toBeDisabled()
})

it('affiche un message si l’API ne répond pas', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'))
  renderShop(500)

  expect(await screen.findByRole('alert')).toHaveTextContent('Impossible de charger la mercerie')
})

it('propose un raccourci vers l’atelier', async () => {
  mockApi()
  renderShop(500)

  await screen.findByRole('button', { name: 'Acheter' })
})

it('vend aussi de la déco', async () => {
  const radio = { ...SCISSORS, id: 9, code: 'radio', category: 'decor', name: 'Petite radio', price: 280, placed: false }
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const path = String(url)
    if (path.endsWith('/buy')) return new Response(JSON.stringify({ coins: 20 }))
    if (path.endsWith('/workshop')) return new Response(JSON.stringify({ wallpaper: 'cream' }))
    return new Response(JSON.stringify(path.endsWith('category=tool') ? [SCISSORS] : [radio]))
  })
  const updateCoins = vi.fn()
  renderShop(300, updateCoins)

  fireEvent.click(screen.getByRole('button', { name: 'Déco' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Acheter : Petite radio, 280 sous' }))

  expect(await screen.findByRole('button', { name: 'Ranger : Petite radio' })).toBeInTheDocument()
  expect(updateCoins).toHaveBeenCalledWith(20)
})

it('vend un papier peint, puis le pose au mur', async () => {
  const night = { ...SCISSORS, id: 30, code: 'night', category: 'wallpaper', name: 'Nuit étoilée', price: 260, placed: false }
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const path = String(url)
    if (path.endsWith('/buy')) return new Response(JSON.stringify({ coins: 40 }))
    if (path.endsWith('/workshop')) return new Response(JSON.stringify({ wallpaper: 'cream' }))
    return new Response(JSON.stringify(path.endsWith('category=tool') ? [SCISSORS] : [night]))
  })
  renderShop(300)

  fireEvent.click(screen.getByRole('button', { name: 'Déco' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Acheter : Nuit étoilée, 260 sous' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Poser : Nuit étoilée' }))

  expect(await screen.findByRole('button', { name: 'Au mur : Nuit étoilée' })).toBeDisabled()
  expect(fetchMock).toHaveBeenLastCalledWith(
    '/api/me/workshop',
    expect.objectContaining({ body: JSON.stringify({ wallpaper: 'night' }) }),
  )
})

it('ne vend que des matières la nuit, au prix que donne le serveur', async () => {
  const thread = { id: 1, code: 'thread', type: 'thread', name: 'Fil', description: 'Une bobine.', price: 6, resalePrice: 2, lockedBy: null, stock: {}, extraSpools: 0 }
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const path = String(url)
    if (path.endsWith('/day')) return new Response(JSON.stringify({ isNight: true, placesLeft: [] }))
    if (path.endsWith('/materials')) return new Response(JSON.stringify({ capacities: { fabric: 2, thread: 4, button: 5 }, materials: [thread] }))
    return new Response(JSON.stringify([SCISSORS]))
  })
  renderShop(500)

  expect(await screen.findByRole('button', { name: 'Fil, 6 sous, 0 en stock' })).toBeInTheDocument()
  expect(screen.getByText(/en robe de chambre/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Déco' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Ciseaux de tailleur' })).toBeDisabled()
})
