export type Seam = {
  length: number
  /** Vitesse du tissu, en pixels par seconde, avant l'effet du tissu et de la machine. */
  speed: number
  /** L'écart de la ligne par rapport au milieu du tissu, après « at » pixels de couture. */
  getX: (at: number) => number
}

type Shape = {
  /** La durée de la couture en lin, sans la machine. */
  seconds: number
  speed: number
  isAngular: boolean
  /** Les écarts par lesquels passe la ligne, à intervalles réguliers. */
  stops: number[]
}

/** Du plus court au plus long. Deux zéros au début : on commence toujours tout droit. */
const SHAPES: Record<string, Shape> = {
  scrunchie: { seconds: 10, speed: 34, isAngular: false, stops: [0, 0, 32, 10, -28, -30, 0] },
  tote: { seconds: 12, speed: 36, isAngular: true, stops: [0, 0, 40, 40, 0, -40, -40, 0, 0] },
  cushion: { seconds: 14, speed: 37, isAngular: true, stops: [0, 0, 30, 0, -30, 0, 30, 0, -30, 0, 30, 0] },
  skirt: { seconds: 16, speed: 38, isAngular: false, stops: [0, 0, 45, 55, 40, -10, -50, -55, -30] },
  shirt: { seconds: 20, speed: 40, isAngular: false, stops: [0, 0, 32, 32, 0, -32, -32, 0, 30, 55, 30, 0, -30, -30] },
  dress: { seconds: 23, speed: 42, isAngular: false, stops: [0, 0, 30, 0, -30, -55, -30, 0, 30, 55, 30, 5, 30, 0, -30, -5, -30, 0] },
  coat: { seconds: 26, speed: 44, isAngular: true, stops: [0, 0, 40, 5, 40, 40, 0, -40, -5, -40, -40, 0, 40, 55, 20, -20, -55, -20, 20, -15, 25, 0] },
}

/** Une fois sur deux, la ligne est retournée comme dans un miroir. */
export function getSeam(pattern: string, random = Math.random): Seam {
  const shape = SHAPES[pattern] ?? SHAPES.scrunchie
  const { seconds, speed, isAngular } = shape
  const side = random() < 0.5 ? -1 : 1
  const stops = shape.stops.map((stop) => stop * side)
  const length = seconds * speed
  const gap = length / (stops.length - 1)

  function getX(at: number): number {
    const index = Math.min(stops.length - 2, Math.max(0, Math.floor(at / gap)))
    const ratio = at / gap - index
    const from = stops[index]
    const to = stops[index + 1]
    if (isAngular) return from + (to - from) * ratio

    return curve([stops[index - 1] ?? from, from, to, stops[index + 2] ?? to], ratio)
  }

  return { length, speed, getX }
}

/** Une courbe de Catmull-Rom : elle passe par chaque point, sans angle. */
function curve([before, from, to, after]: number[], ratio: number): number {
  const first = to - before
  const second = 2 * before - 5 * from + 4 * to - after
  const third = 3 * from - before - 3 * to + after

  return from + 0.5 * ratio * (first + ratio * (second + ratio * third))
}
