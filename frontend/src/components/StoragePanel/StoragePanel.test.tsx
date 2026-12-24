import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it, vi } from 'vitest'
import { useMaterials } from '../../hooks/useMaterials'
import type { Material } from '../../types/Material'
import StoragePanel from './StoragePanel'

const COTTON: Material = {
  id: 2,
  code: 'cotton',
  type: 'fabric',
  name: 'Coton',
  description: '',
  price: 20,
  resalePrice: 10,
  lockedBy: null,
  stock: { sage: 3, cherry: 1 },
  extraSpools: 0,
}

const THREAD: Material = { ...COTTON, id: 1, code: 'thread', type: 'thread', name: 'Fil', stock: {} }

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function mockApi() {
  const store = { capacities: { fabric: 30, thread: 4, button: 1 }, materials: [THREAD, COTTON] }

  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const path = String(url)
    if (path.endsWith('/sell')) return new Response(JSON.stringify({ coins: 120, quantity: 1 }))
    if (path.endsWith('/discard')) return new Response(JSON.stringify({ coins: 100, quantity: 0 }))
    return new Response(JSON.stringify(store))
  })
}

function Storage({ onCoinsChange }: { onCoinsChange: (coins: number) => void }) {
  return <StoragePanel storage={useMaterials(onCoinsChange)} />
}

it('montre les tissus rangés, et seulement ceux qu’on a', async () => {
  mockApi()
  render(<Storage onCoinsChange={vi.fn()} />)

  expect(await screen.findByText('Place prise : 4 / 30')).toBeInTheDocument()
  expect(screen.getAllByRole('button', { name: /en stock/ })).toHaveLength(2)

  fireEvent.click(screen.getByRole('button', { name: 'Fil' }))
  expect(screen.getByText(/Rien ici pour l’instant/)).toBeInTheDocument()
})

it('vend deux coupons et met à jour les sous', async () => {
  const fetchMock = mockApi()
  const onCoinsChange = vi.fn()
  render(<Storage onCoinsChange={onCoinsChange} />)

  fireEvent.click(await screen.findByRole('button', { name: /, 3 en stock/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Une de plus' }))
  fireEvent.click(screen.getByRole('button', { name: 'Vendre : 20 sous' }))

  expect(await screen.findByText('Place prise : 2 / 30')).toBeInTheDocument()
  expect(onCoinsChange).toHaveBeenCalledWith(120)
  expect(fetchMock).toHaveBeenLastCalledWith(
    '/api/materials/2/sell',
    expect.objectContaining({ body: JSON.stringify({ color: 'sage', quantity: 2 }) }),
  )
})

it('demande confirmation avant de jeter', async () => {
  const fetchMock = mockApi()
  render(<Storage onCoinsChange={vi.fn()} />)

  fireEvent.click(await screen.findByRole('button', { name: /, 1 en stock/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Jeter' }))
  expect(fetchMock).toHaveBeenCalledTimes(1)

  fireEvent.click(screen.getByRole('button', { name: 'Confirmer : jeter 1' }))
  expect(await screen.findByText('Place prise : 3 / 30')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Jeter' })).not.toBeInTheDocument()
})
