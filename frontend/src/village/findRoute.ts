import { HIGH_STREET, LOW_STREET, type Point } from './places'

const RIVER = 262
const LEFT_ALLEY = 124
const RIGHT_ALLEY = 399

function alleyOf({ x }: Point): number {
  return x < RIVER ? LEFT_ALLEY : RIGHT_ALLEY
}

// De la rue du haut vers la rue du bas.
function alley(point: Point): Point[] {
  const x = alleyOf(point)
  return [{ x, y: HIGH_STREET }, { x, y: LOW_STREET }]
}

export function findRoute(from: Point, to: Point): Point[] {
  const sameStreet = from.y === to.y
  const sameSide = alleyOf(from) === alleyOf(to)

  if (sameStreet && (from.y === HIGH_STREET || sameSide)) return keepRealMoves(from, [to])

  const leave = from.y === HIGH_STREET ? [] : alley(from).reverse()
  const enter = to.y === HIGH_STREET ? [] : alley(to)

  return keepRealMoves(from, [...leave, ...enter, to])
}

function keepRealMoves(from: Point, route: Point[]): Point[] {
  return route.filter((point, index) => {
    const previous = index === 0 ? from : route[index - 1]
    return point.x !== previous.x || point.y !== previous.y
  })
}