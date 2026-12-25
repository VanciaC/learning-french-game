import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { MiniGame } from '../../minigames/MiniGame'
import { SoundContext, type SoundContextValue } from '../../sound/SoundContext'
import MiniGameCanvas from './MiniGameCanvas'

const FRAME = 50
let now = 0
let nextFrame: FrameRequestCallback | null = null

/** jsdom ne dessine pas et n'a pas d'écran : on avance les images à la main. */
beforeEach(() => {
  now = 0
  nextFrame = null
  vi.spyOn(performance, 'now').mockReturnValue(0)
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({} as never)
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    nextFrame = callback
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => {})
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function advance(seconds: number) {
  act(() => {
    for (let time = 0; time < seconds * 1000; time += FRAME) {
      now += FRAME
      nextFrame?.(now)
    }
  })
}

function createGame() {
  return {
    progress: 0,
    secondsLeft: 10,
    score: null as number | null,
    hasBigMistake: false,
    update: vi.fn(),
    draw: vi.fn(),
    press: vi.fn(),
    moveTo: vi.fn(),
    release: vi.fn(),
    keyDown: vi.fn(),
    keyUp: vi.fn(),
  } satisfies MiniGame
}

it('attend la fin du compte à rebours avant de lancer le jeu', () => {
  const game = createGame()
  render(<MiniGameCanvas game={game} isRunning label="Mini-jeu" onFinish={vi.fn()} />)
  expect(screen.getByText('3')).toBeInTheDocument()

  advance(1.5)
  expect(screen.getByText('2')).toBeInTheDocument()
  expect(game.update).not.toHaveBeenCalled()

  advance(2)
  expect(screen.queryByText('1')).not.toBeInTheDocument()
  expect(game.update).toHaveBeenCalled()
})

it('donne la note quand la partie est finie', () => {
  const game = createGame()
  const onFinish = vi.fn()
  render(<MiniGameCanvas game={game} isRunning label="Mini-jeu" onFinish={onFinish} />)

  advance(4)
  expect(onFinish).not.toHaveBeenCalled()

  game.score = 80
  advance(0.05)
  expect(onFinish).toHaveBeenCalledWith(80)
})

it('suit l’horloge de la musique dans un jeu de rythme', () => {
  const song = { getTime: vi.fn(() => 0), stop: vi.fn() }
  const sound = { startSong: () => song } as unknown as SoundContextValue
  const game = { ...createGame(), music: { notes: [], duration: 10 } }
  const canvas = <MiniGameCanvas game={game} isRunning label="Mini-jeu" onFinish={vi.fn()} />
  const { unmount } = render(<SoundContext value={sound}>{canvas}</SoundContext>)

  song.getTime.mockReturnValue(0.3)
  advance(0.05)
  expect(game.update).toHaveBeenLastCalledWith(0.3)

  song.getTime.mockReturnValue(0.5)
  advance(0.05)
  expect(game.update.mock.lastCall?.[0]).toBeCloseTo(0.2)

  unmount()
  expect(song.stop).toHaveBeenCalled()
})

it('retrouve le bon endroit quand le jeu est couché', () => {
  const game = createGame()
  render(<MiniGameCanvas game={game} isRunning isLandscape label="Mini-jeu" onFinish={vi.fn()} />)
  const canvas = screen.getByRole('img', { name: 'Mini-jeu' })
  canvas.setPointerCapture = vi.fn()
  advance(4)

  vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 200, height: 320 } as DOMRect)
  fireEvent(canvas, new MouseEvent('pointerdown', { bubbles: true, clientX: 150, clientY: 80 }))

  expect(game.press).toHaveBeenCalledWith({ x: 80, y: 50 })
})
