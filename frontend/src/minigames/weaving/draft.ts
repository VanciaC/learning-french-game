/** Le pied qui appuie : la pédale gauche lève un fil de chaîne sur deux, la droite lève les autres. */
export type Pedal = 'left' | 'right'

type Weave = {
  count: number
  motifs: Pedal[][]
  /** Le nombre de rangs avant de changer de motif. */
  rowsPerMotif: number
}

const L = 'left'
const R = 'right'

const WEAVES: Record<string, Weave> = {
  cushion: {
    count: 10,
    motifs: [[L, R], [L, L, R, R], [L, R, R]],
    rowsPerMotif: 10,
  },
  blanket: {
    count: 14,
    motifs: [[L, R, L, L, R], [L, L, R, L, R, R], [L, R, R, L, R, L, L]],
    rowsPerMotif: 7,
  },
}

/** Le carton : la pédale de chaque rang. random est un paramètre pour les tests. */
export function getDraft(pattern: string, random = Math.random): Pedal[] {
  const { count, motifs, rowsPerMotif } = WEAVES[pattern] ?? WEAVES.cushion
  const pick = <T>(choices: T[]): T => choices[Math.floor(random() * choices.length)]

  let motif = pick(motifs)
  const first = Math.floor(random() * motif.length)

  return Array.from({ length: count }, (_, index) => {
    if (index > 0 && index % rowsPerMotif === 0) motif = pick(motifs.filter((other) => other !== motif))

    return motif[(first + index) % motif.length]
  })
}
