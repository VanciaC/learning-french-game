import { expect, it } from 'vitest'
import type { Garment } from '../../types/Sewing'
import { EmbroideryGame } from './EmbroideryGame'
import { CELL, getOrigin } from './grid'
import { COLUMNS, getMotif } from './motifs'

const TOTE: Garment = {
  pattern: 'tote',
  fabric: 'linen',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
}

function pressCell(game: EmbroideryGame, cell: number) {
  const origin = getOrigin(game.motif.rows)

  game.press({
    x: origin.x + (cell % COLUMNS) * CELL + CELL / 2,
    y: origin.y + Math.floor(cell / COLUMNS) * CELL + CELL / 2,
  })
}

/** Une partie où le motif vient de disparaître. */
function startSewing(hasTool = false): EmbroideryGame {
  const game = new EmbroideryGame({ garment: TOTE, hasTool })
  game.update(game.lookSeconds)

  return game
}

it('donne 100 quand on refait tout le motif', () => {
  const game = startSewing()

  game.motif.cells.forEach((cell) => pressCell(game, cell))

  expect(game.score).toBe(100)
})

it('n’accepte aucune croix pendant qu’on regarde le motif', () => {
  const game = new EmbroideryGame({ garment: TOTE, hasTool: false })

  pressCell(game, 0)

  expect(game.crosses.size).toBe(0)
})

it('enlève une croix quand on appuie deux fois', () => {
  const game = startSewing()

  pressCell(game, 0)
  pressCell(game, 0)

  expect(game.crosses.size).toBe(0)
})

it('retire des points pour chaque croix mal placée', () => {
  const game = startSewing()
  const [first, ...others] = game.motif.cells
  const wrong = [...Array(game.motif.rows * COLUMNS).keys()].find((cell) => !game.motif.cells.has(cell))!

  others.forEach((cell) => pressCell(game, cell))
  expect(game.crosses.has(first)).toBe(false)
  pressCell(game, wrong)

  const count = game.motif.cells.size
  expect(game.hasBigMistake).toBe(false)
  expect(game.score).toBe(Math.round(((count - 2) / count) * 100))
})

it('se joue aussi au clavier', () => {
  const game = startSewing()

  game.keyDown('ArrowRight')
  game.keyDown('ArrowDown')
  game.keyDown(' ')
  game.keyDown(' ')

  expect([...game.crosses]).toEqual([COLUMNS + 1])
})

it('laisse plus de temps pour mémoriser avec le tambour à broder', () => {
  const without = new EmbroideryGame({ garment: TOTE, hasTool: false })
  const withTool = new EmbroideryGame({ garment: TOTE, hasTool: true })

  expect(withTool.lookSeconds).toBeGreaterThan(without.lookSeconds)
})

it('donne zéro quand le temps passe sans rien broder', () => {
  const game = startSewing()

  game.update(120)

  expect(game.score).toBe(0)
})

it('tire un motif symétrique, plus haut pour la robe', () => {
  const { rows, cells } = getMotif('dress')

  expect(rows).toBeGreaterThan(getMotif('collar').rows)
  cells.forEach((cell) => {
    const row = Math.floor(cell / COLUMNS)
    const mirror = row * COLUMNS + (COLUMNS - 1 - (cell % COLUMNS))

    expect(cells.has(mirror)).toBe(true)
  })
  expect(getMotif('dress', () => 0)).not.toEqual(getMotif('dress', () => 0.99))
})

it('reste sous 50 quand près d’un tiers du motif est raté', () => {
  const game = startSewing()
  const cells = [...game.motif.cells]
  const wrong = [...Array(game.motif.rows * COLUMNS).keys()].filter((cell) => !game.motif.cells.has(cell))

  const misses = Math.ceil(cells.length * 0.3)

  wrong.slice(0, misses).forEach((cell) => pressCell(game, cell))
  cells.slice(misses).forEach((cell) => pressCell(game, cell))

  expect(game.hasBigMistake).toBe(true)
  expect(game.score).toBeLessThan(50)
})
