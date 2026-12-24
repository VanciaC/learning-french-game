import { RANDOM_TEMPOS } from '../difficulty'

/** Le pied qui appuie : la pédale gauche lève un fil de chaîne sur deux, la droite lève les autres. */
export type Pedal = 'left' | 'right'

export type Pick = {
  pedal: Pedal
  /** Vitesse de la navette pour ce rang, en pixels par seconde. */
  speed: number
}

type Weave = {
  count: number
  speed: number
  motifs: Pedal[][]
  /** Le nombre de rangs avant de changer de motif. */
  rowsPerMotif: number
}

const L = 'left'
const R = 'right'

/** La navette part doucement au premier rang, et finit bien plus vite au dernier. */
const START_PACE = 0.85
const END_PACE = 1.25

const WEAVES: Record<string, Weave> = {
  cushion: {
    count: 10,
    speed: 125,
    motifs: [[L, R], [L, L, R, R], [L, R, R]],
    rowsPerMotif: 10,
  },
  blanket: {
    count: 14,
    speed: 140,
    motifs: [[L, R, L, L, R], [L, L, R, L, R, R], [L, R, R, L, R, L, L]],
    rowsPerMotif: 7,
  },
}

/** Le carton : la pédale et la vitesse de chaque rang. random est un paramètre pour les tests. */
export function getDraft(pattern: string, random = Math.random): Pick[] {
  const { count, speed, motifs, rowsPerMotif } = WEAVES[pattern] ?? WEAVES.cushion
  const pick = <T>(choices: T[]): T => choices[Math.floor(random() * choices.length)]

  let motif = pick(motifs)
  const first = Math.floor(random() * motif.length)

  return Array.from({ length: count }, (_, index) => {
    if (index > 0 && index % rowsPerMotif === 0) motif = pick(motifs.filter((other) => other !== motif))
    const pace = START_PACE + ((END_PACE - START_PACE) * index) / (count - 1)

    return { pedal: motif[(first + index) % motif.length], speed: speed * pace * pick(RANDOM_TEMPOS) }
  })
}
