import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it, vi } from 'vitest'
import SaleOffer from './SaleOffer'

afterEach(cleanup)

function renderOffer(price: number, hasClient = true) {
  const onSell = vi.fn()
  render(<SaleOffer price={price} materialsValue={78} hasClient={hasClient} busy={false} onSell={onSell} />)

  return onSell
}

it('demande une confirmation avant de vendre', () => {
  const onSell = renderOffer(125)
  expect(screen.getByText('(+47 sous)')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Vendre : 125 sous' }))
  expect(onSell).not.toHaveBeenCalled()

  fireEvent.click(screen.getByRole('button', { name: 'Oui, vendre' }))
  expect(onSell).toHaveBeenCalledOnce()
})

it('laisse garder le vêtement', () => {
  const onSell = renderOffer(125)

  fireEvent.click(screen.getByRole('button', { name: 'Vendre : 125 sous' }))
  fireEvent.click(screen.getByRole('button', { name: 'Garder' }))

  expect(screen.getByRole('button', { name: 'Vendre : 125 sous' })).toBeInTheDocument()
  expect(onSell).not.toHaveBeenCalled()
})

it('prévient d’une vente à perte', () => {
  renderOffer(55)

  expect(screen.getByText('(−23 sous, à perte)')).toBeInTheDocument()
})

it('attend une cliente pour vendre', () => {
  renderOffer(125, false)

  expect(screen.getByRole('button', { name: 'Vendre : 125 sous' })).toBeDisabled()
})
