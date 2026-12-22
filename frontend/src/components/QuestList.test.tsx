import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it, vi } from 'vitest'
import QuestList from './QuestList'

const QUEST = {
  id: 1,
  title: 'Synthèse express',
  description: 'Rédige une synthèse.',
  skill: 'Synthèse',
  rewardCoins: 150,
  completed: false,
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function mockApi() {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const isComplete = String(url).endsWith('/complete')
    return new Response(JSON.stringify(isComplete ? { coinsEarned: 150, coins: 170 } : [QUEST]))
  })
}

it('affiche les quêtes renvoyées par l’API', async () => {
  mockApi()
  render(<QuestList onCoinsChange={vi.fn()} />)

  expect(await screen.findByText('Synthèse express')).toBeInTheDocument()
  expect(screen.getByText(/150 sous/)).toBeInTheDocument()
})

it('termine une quête et transmet le nouveau solde', async () => {
  mockApi()
  const onCoinsChange = vi.fn()
  render(<QuestList onCoinsChange={onCoinsChange} />)

  fireEvent.click(await screen.findByRole('button', { name: 'Terminer la quête' }))

  expect(await screen.findByText('✓ Terminée')).toBeInTheDocument()
  expect(onCoinsChange).toHaveBeenCalledWith(170)
})

it('affiche un message si l’API ne répond pas', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'))
  render(<QuestList onCoinsChange={vi.fn()} />)

  expect(await screen.findByText('Impossible de charger les quêtes')).toBeInTheDocument()
})