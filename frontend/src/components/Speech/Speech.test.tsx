import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import Speech from './Speech'

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const TEXT = 'Entre, entre !'
const isTalking = () => document.querySelector('.speech-talking') !== null

it('dit son texte peu à peu, mais le donne entier aux lecteurs d’écran', () => {
  render(<Speech name="Marius" portrait="" text={TEXT} />)

  expect(isTalking()).toBe(true)
  expect(screen.getByText(TEXT, { selector: '.visually-hidden' })).toBeInTheDocument()

  for (let i = 0; i < TEXT.length; i++) act(() => vi.advanceTimersByTime(50))

  expect(isTalking()).toBe(false)
})

it('affiche tout au premier clic', () => {
  render(<Speech name="Marius" portrait="" text={TEXT} />)

  fireEvent.click(screen.getByRole('figure'))

  expect(isTalking()).toBe(false)
})

it('reprend du début quand le texte change', () => {
  const { rerender } = render(<Speech name="Marius" portrait="" text={TEXT} />)
  fireEvent.click(screen.getByRole('figure'))

  rerender(<Speech name="Marius" portrait="" text="Et un café, un !" />)

  expect(isTalking()).toBe(true)
})
