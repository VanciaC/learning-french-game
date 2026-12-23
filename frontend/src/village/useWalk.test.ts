import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { getPlace } from './places'
import { useWalk } from './useWalk'

const bridge = getPlace('bridge').door
const mill = getPlace('mill').door
const gazette = getPlace('gazette').door

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

it('marche jusqu’à la porte, puis s’arrête', () => {
  const { result } = renderHook(() => useWalk(bridge))

  act(() => result.current.walkTo(mill))
  expect(result.current.walk.position).toEqual(mill)
  expect(result.current.walk.seconds).toBeGreaterThan(0)

  act(() => vi.advanceTimersByTime(5000))
  expect(result.current.walk.seconds).toBe(0)
})

it('finit son bout de rue avant de changer de chemin', () => {
  const { result } = renderHook(() => useWalk(bridge))

  act(() => result.current.walkTo(gazette))
  const firstCorner = result.current.walk.position

  act(() => result.current.walkTo(bridge))
  expect(result.current.walk.position).toEqual(firstCorner)

  act(() => vi.advanceTimersByTime(1500))
  expect(result.current.walk.position).toEqual(bridge)
})
