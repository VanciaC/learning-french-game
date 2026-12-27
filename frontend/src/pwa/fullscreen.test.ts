import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { fullscreen } from './fullscreen'

let element: Element | null
/** Comment le téléphone a ouvert le jeu. */
let mode: string
const request = vi.fn(() => {
  setElement(document.documentElement)

  return Promise.resolve()
})

function setElement(next: Element | null) {
  element = next
  document.dispatchEvent(new Event('fullscreenchange'))
}

beforeAll(() => {
  Object.defineProperties(document, {
    fullscreenEnabled: { value: true },
    fullscreenElement: { get: () => element },
    exitFullscreen: { value: () => setElement(null) },
  })
  document.documentElement.requestFullscreen = request
  fullscreen.listen()
})

beforeEach(() => {
  mode = 'minimal-ui'
  element = null
  localStorage.clear()
  request.mockClear()
  vi.stubGlobal('navigator', { maxTouchPoints: 5 })
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === `(display-mode: ${mode})` }))
  // Comme si elle revenait dans le jeu.
  document.dispatchEvent(new Event('visibilitychange'))
})

afterEach(() => vi.unstubAllGlobals())

it('passe en plein écran au premier toucher, depuis l’icône', () => {
  document.body.click()
  document.body.click()

  expect(request).toHaveBeenCalledOnce()
})

it('ne force rien dans un onglet, ni quand elle vient d’en sortir', () => {
  mode = 'browser'
  document.body.click()
  expect(request).not.toHaveBeenCalled()

  mode = 'minimal-ui'
  document.body.click()
  setElement(null)
  document.body.click()
  expect(request).toHaveBeenCalledOnce()
})

it('retient le choix fait dans les réglages', () => {
  mode = 'browser'
  fullscreen.toggle()
  expect(localStorage.getItem('fullscreen')).toBe('on')

  fullscreen.toggle()
  expect(localStorage.getItem('fullscreen')).toBe('off')
  expect(fullscreen.isActive()).toBe(false)
})

it('laisse faire le système quand l’appli est déjà en plein écran', () => {
  mode = 'fullscreen'
  document.body.click()

  expect(fullscreen.isAvailable()).toBe(false)
  expect(request).not.toHaveBeenCalled()
})
