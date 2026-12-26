import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { installPrompt } from '../../pwa/installPrompt'
import InstallButton from './InstallButton'

let isStandalone = false

beforeAll(() => installPrompt.listen())
beforeEach(() => {
  isStandalone = false
  vi.stubGlobal('matchMedia', () => ({ matches: isStandalone }))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function offerInstall() {
  const prompt = vi.fn().mockResolvedValue(undefined)
  act(() => {
    window.dispatchEvent(Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt }))
  })

  return prompt
}

it('ne montre rien si le navigateur ne sait pas installer', () => {
  const { container } = render(<InstallButton />)

  expect(container).toBeEmptyDOMElement()
})

it('ouvre la fenêtre du navigateur, une seule fois', async () => {
  render(<InstallButton />)
  const prompt = offerInstall()

  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Installer le jeu' }))
  })

  expect(prompt).toHaveBeenCalledOnce()
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})

it('explique comment faire sur un iPhone', () => {
  vi.stubGlobal('navigator', { standalone: false, maxTouchPoints: 5 })

  render(<InstallButton />)

  expect(screen.getByText('Partager')).toBeInTheDocument()
})

it('disparaît une fois le jeu installé', () => {
  isStandalone = true
  vi.stubGlobal('navigator', { standalone: true, maxTouchPoints: 5 })

  const { container } = render(<InstallButton />)

  expect(container).toBeEmptyDOMElement()
})
