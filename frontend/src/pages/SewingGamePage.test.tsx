import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import type { Creation } from '../types/Sewing'
import SewingGamePage from './SewingGamePage'

const TOTE: Creation = {
  id: 9,
  pattern: 'tote',
  name: 'Tote bag',
  fabric: 'cotton',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
  steps: ['cutting', 'embroidery'],
  scores: [],
  currentStep: 'embroidery',
  quality: null,
  materialsValue: 30,
  price: null,
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function openGarment(creation: Creation, id = creation.id) {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) =>
    new Response(JSON.stringify(String(url).endsWith('/creations') ? { capacity: 1, creations: [creation] } : [])),
  )

  render(
    <MemoryRouter initialEntries={[`/atelier/creations/${id}`]}>
      <Routes>
        <Route path="/atelier/creations/:id" element={<SewingGamePage />} />
      </Routes>
    </MemoryRouter>,
  )
}

it('affiche la qualité d’un vêtement fini', async () => {
  openGarment({ ...TOTE, currentStep: null, quality: 88, price: 42 })

  expect(await screen.findByText('C’est fini ! Qualité : 88 %')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Superbe' })).toBeInTheDocument()
  expect(screen.getByText(/Tu peux le vendre 42 sous/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Voir mes vêtements' })).toHaveAttribute('href', '/atelier?coin=vetements')
})

it('lance le mini-jeu de l’étape en cours', async () => {
  openGarment({ ...TOTE, steps: ['weaving'], currentStep: 'weaving' })

  expect(await screen.findByRole('heading', { name: 'Tissage' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'C’est parti' })).toBeInTheDocument()
})

it('refuse un vêtement inconnu', async () => {
  openGarment(TOTE, 12)

  expect(await screen.findByRole('alert')).toHaveTextContent('Ce vêtement n’existe pas')
})
