import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it, vi } from 'vitest'
import QuestList from './QuestList'

afterEach(() => {
  vi.restoreAllMocks()
})

it('affiche les quêtes renvoyées par l’API', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(
      JSON.stringify([
        { id: 1, title: 'Synthèse express', description: 'Rédige une synthèse.', skill: 'écrit', rewardCoins: 15 },
      ]),
    ),
  )

  render(<QuestList />)

  expect(await screen.findByText('Synthèse express')).toBeInTheDocument()
  expect(await screen.findByText(/15 sous/)).toBeInTheDocument()
})

it('affiche un message si l’API ne répond pas', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'))

  render(<QuestList />)

  expect(await screen.findByText('Impossible de charger les quêtes')).toBeInTheDocument()
})