import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it, vi } from 'vitest'
import type { Material } from '../../types/Material'
import MaterialAisle from './MaterialAisle'

const THREAD: Material = {
  id: 1,
  code: 'thread',
  type: 'thread',
  name: 'Fil',
  description: 'Compte une à quatre bobines par vêtement.',
  price: 5,
  resalePrice: 2,
  lockedBy: null,
  stock: { cherry: 1 },
  extraSpools: 0,
}

const SILK: Material = {
  id: 5,
  code: 'silk',
  type: 'fabric',
  name: 'Soie',
  description: 'La plus précieuse.',
  price: 80,
  resalePrice: 40,
  lockedBy: 'Étagère à tissus',
  stock: {},
  extraSpools: 0,
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function mockApi(thread = THREAD) {
  const store = { capacities: { fabric: 2, thread: 4 }, materials: [thread, SILK] }

  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const isBuy = String(url).endsWith('/buy')
    return new Response(JSON.stringify(isBuy ? { coins: 90, quantity: 2 } : store))
  })
}

it('achète deux bobines de la couleur choisie', async () => {
  const fetchMock = mockApi()
  const onCoinsChange = vi.fn()
  render(<MaterialAisle coins={100} onCoinsChange={onCoinsChange} />)

  fireEvent.click(await screen.findByRole('button', { name: 'Vert sapin, 0 en stock' }))
  fireEvent.click(screen.getByRole('button', { name: 'Une de plus' }))
  fireEvent.click(screen.getByRole('button', { name: 'Acheter' }))

  expect(await screen.findByRole('button', { name: 'Vert sapin, 2 en stock' })).toBeInTheDocument()
  expect(screen.getByText('Bobines rangées : 3 / 4')).toBeInTheDocument()
  expect(onCoinsChange).toHaveBeenCalledWith(90)
  expect(fetchMock).toHaveBeenLastCalledWith(
    '/api/materials/1/buy',
    expect.objectContaining({ body: JSON.stringify({ color: 'fir', quantity: 2 }) }),
  )
})

it('bloque l’achat quand le rangement est plein', async () => {
  mockApi({ ...THREAD, stock: { cherry: 4 } })
  render(<MaterialAisle coins={100} onCoinsChange={vi.fn()} />)

  expect(await screen.findByRole('button', { name: 'Plus de place' })).toBeDisabled()
})

it('dit quel outil débloque la soie', async () => {
  mockApi()
  render(<MaterialAisle coins={100} onCoinsChange={vi.fn()} />)

  fireEvent.click(await screen.findByRole('button', { name: 'Soie, 80 sous, 0 en stock' }))

  expect(screen.getByRole('button', { name: 'Il faut : Étagère à tissus' })).toBeDisabled()
})
