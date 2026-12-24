/** Une maille endroit fait un V, une maille envers fait un tiret. */
export type StitchType = 'knit' | 'purl'

/** at : la place de la maille sur le rang, en pixels. */
export type Stitch = { type: StitchType; at: number }

export type Row = {
  stitches: Stitch[]
  /** Vitesse de défilement, en pixels par seconde, avant l'effet du tissu. */
  speed: number
}

type Knitwear = {
  count: number
  speed: number
  /** Un motif est tiré au sort pour toute la partie, puis répété. */
  motifs: StitchType[][]
  /** Des suites d'écarts entre les mailles. Une nouvelle est tirée au sort dès que l'autre est finie. */
  rhythms: number[][]
}

const K = 'knit'
const P = 'purl'

const START = 88
export const SMALLEST_GAP = 34

const KNITWEAR: Record<string, Knitwear> = {
  beanie: {
    count: 9,
    speed: 42,
    motifs: [[K, P], [K, K, P], [K, P, P]],
    rhythms: [[44, 44], [52, 36], [38, 50]],
  },
  scarf: {
    count: 18,
    speed: 44,
    motifs: [[K, K, P, P], [K, K, P, K, P, P], [K, P, P, P, K, K]],
    rhythms: [[44, 44], [54, 34], [34, 54], [62, 34, 36]],
  },
  cardigan: {
    count: 27,
    speed: 48,
    motifs: [
      [K, K, K, P, K, P, P, K, P],
      [K, P, K, K, P, P, P, K, P],
      [P, K, K, P, K, P, K, K, P],
    ],
    rhythms: [[58, 34, 34, 48], [70, 34, 34, 36], [48, 38, 50, 38], [34, 60, 34, 46]],
  },
}

/** random est un paramètre pour que les tests puissent choisir le tirage. */
export function getRow(pattern: string, random = Math.random): Row {
  const { count, speed, motifs, rhythms } = KNITWEAR[pattern] ?? KNITWEAR.scarf
  const pick = <T>(choices: T[]): T => choices[Math.floor(random() * choices.length)]

  const motif = pick(motifs)
  const first = Math.floor(random() * motif.length)
  const gaps: number[] = []
  while (gaps.length < count) gaps.push(...pick(rhythms))

  let at = START
  const stitches = Array.from({ length: count }, (_, index) => {
    if (index > 0) at += gaps[index]

    return { type: motif[(first + index) % motif.length], at }
  })

  return { stitches, speed }
}
