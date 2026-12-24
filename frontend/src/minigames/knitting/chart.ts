/** Une maille endroit fait un V, une maille envers fait un tiret. */
export type StitchType = 'knit' | 'purl'

type Knitwear = {
  count: number
  /** Un motif est tiré au sort pour toute la partie, puis répété. */
  motifs: StitchType[][]
}

const K = 'knit'
const P = 'purl'

const KNITWEAR: Record<string, Knitwear> = {
  beanie: { count: 8, motifs: [[K, P], [K, K, P], [K, P, P]] },
  scarf: { count: 11, motifs: [[K, K, P, P], [K, K, P, K, P, P], [K, P, P, P, K, K]] },
  cardigan: {
    count: 14,
    motifs: [
      [K, K, K, P, K, P, P, K, P],
      [K, P, K, K, P, P, P, K, P],
      [P, K, K, P, K, P, K, K, P],
    ],
  },
}

/** La grille à suivre, maille par maille. random est un paramètre pour les tests. */
export function getChart(pattern: string, random = Math.random): StitchType[] {
  const { count, motifs } = KNITWEAR[pattern] ?? KNITWEAR.scarf
  const motif = motifs[Math.floor(random() * motifs.length)]
  const first = Math.floor(random() * motif.length)

  return Array.from({ length: count }, (_, index) => motif[(first + index) % motif.length])
}
