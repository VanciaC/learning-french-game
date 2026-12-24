import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { useState } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import type { Garment } from '../../types/Sewing'
import SewingPanel from './SewingPanel'
import { MemoryRouter } from 'react-router'

const PATTERNS = [
  { id: 1, code: 'scarf', name: 'Écharpe', spools: 2, buttons: 0, steps: ['knitting', 'ironing'], lockedBy: null },
  { id: 2, code: 'blanket', name: 'Plaid tissé', spools: 3, buttons: 0, steps: ['weaving'], lockedBy: 'Métier à tisser' },
  { id: 3, code: 'cardigan', name: 'Gilet', spools: 2, buttons: 4, steps: ['knitting', 'buttons'], lockedBy: null },
]

const COTTON = {
  id: 5,
  code: 'cotton',
  type: 'fabric',
  name: 'Coton',
  description: '',
  price: 20,
  lockedBy: null,
  stock: { sage: 1 },
  extraSpools: 0,
}

const SILK = { ...COTTON, id: 6, code: 'silk', name: 'Soie', stock: { sage: 1 }, extraSpools: 1 }
const THREAD = { ...COTTON, id: 7, code: 'thread', type: 'thread', name: 'Fil', stock: { cream: 2 } }
const BUTTONS = { ...COTTON, id: 8, code: 'button', type: 'button', name: 'Boutons', price: 2, stock: { cherry: 4 } }

const CREATION = {
  id: 9,
  pattern: 'scarf',
  name: 'Écharpe',
  fabric: 'cotton',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
  steps: ['knitting', 'ironing'],
  scores: [],
  currentStep: 'knitting',
  quality: null,
  materialsValue: 30,
  price: null,
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function mockApi(creations: object[] = []) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const path = String(url)
    if (path.endsWith('/start')) return new Response(JSON.stringify(CREATION))
    if (path.endsWith('/sell')) return new Response(JSON.stringify({ price: 42, coins: 142, clients: 1 }))
    if (path.endsWith('/supply')) return new Response(JSON.stringify({ coins: 92 }))
    if (path.endsWith('/patterns')) return new Response(JSON.stringify(PATTERNS))
    if (path.endsWith('/creations')) return new Response(JSON.stringify({ capacity: 1, clients: 2, coinsBeforeNextClient: 40, creations }))
    return new Response(JSON.stringify({ capacities: { fabric: 30, thread: 60, button: 50 }, materials: [THREAD, COTTON, SILK, BUTTONS] }))
  })
}

function Workbench({ coins = 100, onCoinsChange = vi.fn() }) {
  const [garment, setGarment] = useState<Garment>({
    pattern: 'scarf',
    fabric: 'cotton',
    color: 'sage',
    accentColor: null,
    threadColor: 'cream',
    buttonColor: 'mustard',
  })

  return (
    <MemoryRouter>
      <SewingPanel garment={garment} coins={coins} onCoinsChange={onCoinsChange} onChange={setGarment} />
    </MemoryRouter>
  )
}

it('commence un vêtement et le pose sur l’établi', async () => {
  const fetchMock = mockApi()
  render(<Workbench />)

  fireEvent.click(await screen.findByRole('button', { name: 'Commencer' }))

  expect(await screen.findByText('À faire : Tricot, Repassage')).toBeInTheDocument()
  expect(fetchMock).toHaveBeenCalledWith(
    '/api/patterns/1/start',
    expect.objectContaining({
      body: JSON.stringify({ fabricId: 5, color: 'sage', accentColor: null, threadColor: 'cream', buttonColor: 'mustard' }),
    }),
  )
})

it('demande un coupon de plus pour une deuxième couleur', async () => {
  mockApi()
  render(<Workbench />)

  fireEvent.click(await screen.findByRole('button', { name: '2e couleur' }))
  fireEvent.click(screen.getByRole('button', { name: 'Rose, 0 en stock' }))

  expect(screen.getByText('Coton rose')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Il te manque des matières' })).toBeDisabled()

  fireEvent.click(screen.getByRole('button', { name: 'Une seule couleur' }))
  expect(screen.getByRole('button', { name: 'Commencer' })).toBeEnabled()
})

it('demande une bobine de plus pour la soie', async () => {
  mockApi()
  render(<Workbench />)

  fireEvent.click(await screen.findByRole('button', { name: 'Soie' }))

  expect(screen.getByText('2 / 3')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Il te manque des matières' })).toBeDisabled()
})

it('demande des boutons de la couleur choisie pour un gilet', async () => {
  mockApi()
  render(<Workbench />)

  expect(await screen.findByRole('button', { name: 'Écharpe' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Boutons' })).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Gilet' }))
  expect(screen.getByText('Boutons moutarde')).toBeInTheDocument()
  expect(screen.getByText('À coudre : 4 boutons')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Il te manque des matières' })).toBeDisabled()

  fireEvent.click(screen.getByRole('button', { name: 'Boutons' }))
  fireEvent.click(screen.getByRole('button', { name: /, 4 en stock/ }))
  expect(screen.getByRole('button', { name: 'Commencer' })).toBeEnabled()
})

it('bloque un modèle s’il manque son outil', async () => {
  mockApi()
  render(<Workbench />)

  fireEvent.click(await screen.findByRole('button', { name: 'Plaid tissé' }))

  expect(screen.getByRole('button', { name: 'Il faut : Métier à tisser' })).toBeDisabled()
})

it('grise les modèles s’il manque un outil ou des matières', async () => {
  mockApi()
  render(<Workbench />)

  expect(await screen.findByRole('button', { name: 'Écharpe' })).not.toHaveClass('pattern-unavailable')
  expect(screen.getByRole('button', { name: 'Plaid tissé' })).toHaveClass('pattern-unavailable')

  fireEvent.click(screen.getByRole('button', { name: 'Soie' }))
  expect(screen.getByRole('button', { name: 'Écharpe' })).toHaveClass('pattern-unavailable')
})

it('grise les couleurs qui manquent pour la partie choisie', async () => {
  mockApi()
  render(<Workbench />)

  expect(await screen.findByRole('button', { name: 'Rose, 0 en stock' })).toHaveClass('color-missing')
  expect(screen.getByRole('button', { name: /, 1 en stock/ })).not.toHaveClass('color-missing')

  fireEvent.click(screen.getByRole('button', { name: 'Fil' }))
  expect(screen.getByRole('button', { name: /, 2 en stock/ })).not.toHaveClass('color-missing')

  fireEvent.click(screen.getByRole('button', { name: 'Soie' }))
  expect(screen.getByRole('button', { name: /, 2 en stock/ })).toHaveClass('color-missing')
})

it('dit que le vêtement est commencé, même si le stock ne se recharge pas', async () => {
  const fetchMock = mockApi()
  render(<Workbench />)
  const button = await screen.findByRole('button', { name: 'Commencer' })

  fetchMock.mockImplementation(async (url) =>
    String(url).endsWith('/start')
      ? new Response(JSON.stringify(CREATION))
      : new Response('{}', { status: 500 }),
  )
  fireEvent.click(button)

  expect(await screen.findByRole('alert')).toHaveTextContent('Le vêtement est commencé')
  expect(screen.getByText('À faire : Tricot, Repassage')).toBeInTheDocument()
})

it('attend la fin du vêtement en cours avant d’en commencer un autre', async () => {
  mockApi([CREATION])
  render(<Workbench />)

  expect(await screen.findByRole('button', { name: 'Finis d’abord un vêtement' })).toBeDisabled()
  expect(screen.getByText('En cours : 1 / 1')).toBeInTheDocument()
})

it('ne compte pas les vêtements finis', async () => {
  mockApi([{ ...CREATION, scores: [80, 80], currentStep: null, quality: 80, price: 42 }])
  render(<Workbench />)

  expect(await screen.findByRole('button', { name: 'Commencer' })).toBeEnabled()
  expect(screen.getByText('En cours : 0 / 1')).toBeInTheDocument()
})

it('achète d’un coup ce qu’il manque', async () => {
  const fetchMock = mockApi()
  const onCoinsChange = vi.fn()
  render(<Workbench onCoinsChange={onCoinsChange} />)

  expect(await screen.findByRole('button', { name: 'Commencer' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Acheter/ })).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Gilet' }))
  fireEvent.click(screen.getByRole('button', { name: /Acheter ce qu’il manque.*8 sous/ }))

  await vi.waitFor(() => expect(onCoinsChange).toHaveBeenCalledWith(92))
  expect(fetchMock).toHaveBeenCalledWith('/api/patterns/3/supply', expect.objectContaining({ method: 'POST' }))
})

it('dit combien de sous il manque pour tout acheter', async () => {
  mockApi()
  render(<Workbench coins={5} />)

  fireEvent.click(await screen.findByRole('button', { name: 'Gilet' }))

  expect(screen.getByRole('button', { name: /Il te manque 3 sous/ })).toBeDisabled()
})

it('vend un vêtement fini à une cliente', async () => {
  const fetchMock = mockApi([{ ...CREATION, scores: [80, 80], currentStep: null, quality: 80, price: 42 }])
  const onCoinsChange = vi.fn()
  render(<Workbench onCoinsChange={onCoinsChange} />)

  expect(await screen.findByText(/2 clientes attendent/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Vendre : 42 sous' }))
  fireEvent.click(screen.getByRole('button', { name: 'Oui, vendre' }))

  expect(await screen.findByRole('status')).toHaveTextContent('Écharpe : vendu 42 sous !')
  expect(screen.getByText(/Une cliente attend/)).toBeInTheDocument()
  expect(screen.getByText('Rien sur l’établi pour l’instant.')).toBeInTheDocument()
  expect(onCoinsChange).toHaveBeenCalledWith(142)
  expect(fetchMock).toHaveBeenCalledWith('/api/me/creations/9/sell', expect.objectContaining({ method: 'POST' }))
})
