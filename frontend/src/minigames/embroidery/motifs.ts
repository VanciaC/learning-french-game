export const COLUMNS = 6

export type Motif = {
  rows: number
  /** Les cases à broder, numérotées de gauche à droite puis de haut en bas. */
  cells: Set<number>
  /** Le temps pour mémoriser le motif, en secondes. */
  lookSeconds: number
}

/** Chaque ligne est symétrique : le motif l'est donc aussi, et il est plus facile à retenir. */
const LINES = ['..XX..', '.X..X.', 'X....X', 'X.XX.X', 'XX..XX', '.XXXX.']

const SIZES: Record<string, { rows: number; lookSeconds: number }> = {
  collar: { rows: 4, lookSeconds: 3.1 },
  tote: { rows: 5, lookSeconds: 3.4 },
  dress: { rows: 6, lookSeconds: 3.7 },
}

/** Tire les lignes au sort, sans jamais mettre deux fois la même à la suite. */
export function getMotif(pattern: string, random = Math.random): Motif {
  const { rows, lookSeconds } = SIZES[pattern] ?? SIZES.tote
  const cells = new Set<number>()
  let previous = ''

  for (let row = 0; row < rows; row++) {
    const choices = LINES.filter((line) => line !== previous)
    previous = choices[Math.floor(random() * choices.length)]
    ;[...previous].forEach((mark, column) => {
      if (mark === 'X') cells.add(row * COLUMNS + column)
    })
  }

  return { rows, cells, lookSeconds }
}
