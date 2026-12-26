import '@testing-library/jest-dom/vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import PagedText from './PagedText'

const WIDTH = 300
/** Un texte caché n'a plus de largeur. */
let width = WIDTH
let measure: () => void

beforeEach(() => {
  width = WIDTH
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: () => void) {
      measure = callback
    }
    observe() {}
    disconnect() {}
  })
  // jsdom ne met rien en page : on lui dit que le texte remplit trois écrans.
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(() => width)
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(WIDTH * 3)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function turnTo(viewport: Element, page: number) {
  viewport.scrollLeft = page * WIDTH
  fireEvent.scroll(viewport)
}

it('compte les pages, et dit où l’on en est', () => {
  const { container } = render(<PagedText><p>Un long texte</p></PagedText>)
  act(() => measure())

  expect(screen.getByText('Page 1 sur 3')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Page précédente' })).toBeDisabled()

  turnTo(container.querySelector('.paged-viewport')!, 2)
  expect(screen.getByText('Page 3 sur 3')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Page suivante' })).toBeDisabled()
})

it('retrouve sa page après avoir été caché', () => {
  const { container } = render(<PagedText><p>Un long texte</p></PagedText>)
  const viewport = container.querySelector('.paged-viewport')!
  act(() => measure())
  turnTo(viewport, 1)

  width = 0
  act(() => measure())
  viewport.scrollLeft = 0
  width = WIDTH
  act(() => measure())

  expect(viewport.scrollLeft).toBe(WIDTH)
  expect(screen.getByText('Page 2 sur 3')).toBeInTheDocument()
})
