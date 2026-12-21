import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'

afterEach(() => {
  vi.restoreAllMocks()
})

it("affiche le message renvoyé par l'API", async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify({ message: 'Bonjour Nina' })),
  )

  render(<App />)

  expect(await screen.findByText('Bonjour Nina')).toBeInTheDocument()
})