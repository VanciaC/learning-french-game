import { useEffect, useState } from 'react'
import { findRoute } from './findRoute'
import type { Point } from './places'

const PIXELS_PER_SECOND = 130

export type Walk = {
  position: Point
  path: Point[]
  seconds: number
  facingLeft: boolean
}

function nextStep(walk: Walk): Walk {
  const [next, ...path] = walk.path
  if (!next) return { ...walk, seconds: 0 }

  const { position } = walk
  const distance = Math.abs(next.x - position.x) + Math.abs(next.y - position.y)

  return {
    position: next,
    path,
    seconds: distance / PIXELS_PER_SECOND,
    facingLeft: next.x === position.x ? walk.facingLeft : next.x < position.x,
  }
}

export function useWalk(start: Point) {
  const [walk, setWalk] = useState<Walk>({ position: start, path: [], seconds: 0, facingLeft: false })
  const { position, seconds } = walk

  useEffect(() => {
    if (seconds === 0) return

    const timer = setTimeout(() => setWalk(nextStep), seconds * 1000)
    return () => clearTimeout(timer)
  }, [position, seconds])

  function walkTo(destination: Point) {
    setWalk((current) => {
      const updated = { ...current, path: findRoute(current.position, destination) }
      return current.seconds > 0 ? updated : nextStep(updated)
    })
  }

  return { walk, walkTo }
}