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

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function mockApi() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, options) => {
    const path = String(url)
    if (path.endsWith('/buy')) return new Response(JSON.stringify({ coins: 20 }))
    if (path.endsWith('/workshop')) return new Response(JSON.stringify({ wallpaper: 'cream' }))
    if (options?.method === 'PATCH') return new Response(JSON.stringify({ placed: false }))
    return new Response(JSON.stringify([RUG, SCISSORS]))
  })
}

function renderWorkshop(coins: number, updateCoins = vi.fn()) {
  const user = { id: 1, email: 'joueuse@example.com', coins }

  render(
    <AuthContext value={{ user, loading: false, signIn: vi.fn(), signOut: vi.fn(), updateCoins }}>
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
