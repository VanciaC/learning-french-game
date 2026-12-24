import { expect, it } from 'vitest'
import type { Garment } from '../../types/Sewing'
import { CuttingGame } from './CuttingGame'

const TOTE: Garment = {
  pattern: 'tote',
  fabric: 'cotton',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
}

/** Suit tout le trait, avec un décalage en pixels. */
function cutEverything(game: CuttingGame, gap: number) {
  game.press(game.outline[0])
  game.outline.forEach(({ x, y }) => game.moveTo({ x: x + gap, y: y + gap }))
}

function cutHalf(game: CuttingGame) {
  game.press(game.outline[0])
  game.outline.slice(0, game.outline.length / 2).forEach((point) => game.moveTo(point))
}

it('donne 100 quand on suit le trait', () => {
  const game = new CuttingGame({ garment: TOTE, hasTool: false })
  expect(game.score).toBeNull()

  cutEverything(game, 0)

  expect(game.score).toBe(100)
})

it('pardonne plus d’écarts avec les ciseaux de tailleur', () => {
  const without = new CuttingGame({ garment: TOTE, hasTool: false })
  const withTool = new CuttingGame({ garment: TOTE, hasTool: true })

  cutEverything(without, 5)
  cutEverything(withTool, 5)

  expect(withTool.score).toBeGreaterThan(without.score!)
})

it('ne coupe pas si on ne part pas du rond jaune', () => {
  const game = new CuttingGame({ garment: TOTE, hasTool: false })

  game.press({ x: 300, y: 190 })
  game.moveTo({ x: 160, y: 40 })

  expect(game.progress).toBe(0)
})

it('s’arrête quand le temps est écoulé', () => {
  const game = new CuttingGame({ garment: TOTE, hasTool: false })

  game.update(120)

  expect(game.score).toBe(0)
})

it('donne 0 quand on coupe n’importe où', () => {
  const game = new CuttingGame({ garment: { ...TOTE, pattern: 'scrunchie' }, hasTool: false })
  const scribble = [
    [120, 30], [130, 65], [180, 32], [190, 58], [280, 34], [278, 65], [310, 65], [308, 145],
    [220, 140], [110, 178], [20, 140], [12, 90], [70, 60], [150, 108], [255, 90], [230, 128],
    [130, 112], [75, 138], [50, 110], [22, 112],
  ]

  game.press(game.outline[0])
  scribble.forEach(([x, y]) => game.moveTo({ x, y }))
  game.update(120)

  expect(game.score).toBe(0)
})

it('compte l’écart en distance, pas en nombre de mouvements', () => {
  const fast = new CuttingGame({ garment: TOTE, hasTool: false })
  const slow = new CuttingGame({ garment: TOTE, hasTool: false })

  for (const [game, jump] of [[fast, 30], [slow, 1]] as const) {
    cutHalf(game)
    const { x, y } = game.scissors
    for (let gap = jump; gap <= 30; gap += jump) game.moveTo({ x: x - gap, y })
    game.update(120)
  }

  expect(Math.abs(fast.score! - slow.score!)).toBeLessThanOrEqual(1)
})

it('ne perd que des points après un petit écart', () => {
  const game = new CuttingGame({ garment: TOTE, hasTool: false })

  cutHalf(game)
  const { x, y } = game.scissors
  game.moveTo({ x: x - 16, y })
  game.moveTo({ x, y })
  game.outline.slice(game.outline.length / 2).forEach((point) => game.moveTo(point))

  expect(game.hasBigMistake).toBe(false)
  expect(game.score).toBeLessThan(100)
})

it('reste sous 50 après un grand coup de ciseaux loin du trait', () => {
  const game = new CuttingGame({ garment: TOTE, hasTool: false })

  cutHalf(game)
  const { x, y } = game.scissors
  game.moveTo({ x: x - 50, y })
  game.moveTo({ x, y })
  game.outline.slice(game.outline.length / 2).forEach((point) => game.moveTo(point))

  expect(game.score).toBe(49)
})
