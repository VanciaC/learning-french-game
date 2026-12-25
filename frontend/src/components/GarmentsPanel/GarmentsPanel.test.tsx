import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import type { Creation } from '../../types/Sewing'
import GarmentsPanel from './GarmentsPanel'

const STARTED: Creation = {
  id: 9,
  pattern: 'scarf',
  name: 'Écharpe',
  fabric: 'cotton',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
  steps: ['knitting', 'ironing'],
  scores: [80],
  currentStep: 'ironing',
  quality: null,
  materialsValue: 30,
  price: null,
}

const FINISHED: Creation = { ...STARTED, id: 10, name: 'Jupe', scores: [80, 80], currentStep: null, quality: 80, price: 42 }

afterEach(cleanup)

function renderPanel({ creations = [STARTED, FINISHED], clients = 2, coinsBeforeNextClient = 40 as number | null, isNight = false } = {}) {
  const actions = { onSell: vi.fn(), onAbandon: vi.fn(), onSew: vi.fn() }
  render(
    <MemoryRouter>
      <GarmentsPanel
        workbench={{ capacity: 1, clients, coinsBeforeNextClient, creations }}
        lastSale={null}
        selectedId={null}
        isNight={isNight}
        busy={false}
        {...actions}
      />
    </MemoryRouter>,
  )

  return actions
}

it('reprend un vêtement là où il en est', () => {
  renderPanel()

  expect(screen.getByText('À faire : Repassage')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Continuer : Repassage' })).toHaveAttribute('href', '/atelier/creations/9')
  expect(screen.getByRole('progressbar', { name: 'Avancement : Écharpe' })).toHaveAttribute('value', '1')
})

it('demande avant d’abandonner, et prévient que les matières sont perdues', () => {
  const { onAbandon } = renderPanel()

  fireEvent.click(screen.getByRole('button', { name: 'Abandonner' }))
  expect(screen.getByText('Le tissu est déjà coupé : tes matières (30 sous) seront perdues.')).toBeInTheDocument()
  expect(onAbandon).not.toHaveBeenCalled()

  fireEvent.click(screen.getByRole('button', { name: 'Oui, le jeter' }))
  expect(onAbandon).toHaveBeenCalledWith(STARTED)
})

it('vend un vêtement fini après une confirmation', () => {
  const { onSell } = renderPanel()

  expect(screen.getByText(/2 clientes attendent/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Vendre : 42 sous' }))
  fireEvent.click(screen.getByRole('button', { name: 'Oui, vendre' }))

  expect(onSell).toHaveBeenCalledWith(FINISHED)
})

it('ne vend rien la nuit', () => {
  renderPanel({ clients: 0, isNight: true })

  expect(screen.getByText(/Le village dort, et les clientes aussi/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Vendre : 42 sous' })).toBeDisabled()
})

it('annonce une cliente sans fin quand tout est acheté', () => {
  renderPanel({ clients: 1, coinsBeforeNextClient: null })

  expect(screen.getByText(/il en viendra toujours une autre/)).toBeInTheDocument()
})

it('envoie coudre quand la penderie est vide', () => {
  const { onSew } = renderPanel({ creations: [] })

  fireEvent.click(screen.getByRole('button', { name: 'Coudre un vêtement' }))

  expect(onSew).toHaveBeenCalled()
})
