import { expect, it } from 'vitest'
import type { Garment } from '../../types/Sewing'
import { KnittingGame } from './KnittingGame'

const BEANIE: Garment = {
  pattern: 'beanie',
  fabric: 'merino',
  color: 'plum',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
}

const FRAME = 1 / 60

/** Joue toute la partie. getKey choisit la flèche quand une maille arrive dans le cadre. */
function knitEverything(game: KnittingGame, getKey: (index: number) => string | null) {
  while (game.score === null) {
    game.update(FRAME)
    const index = game.results.length
    if (index >= game.stitches.length || Math.abs(game.getDistance(index)) > 1) continue

    const key = getKey(index)
    if (!key) continue
    game.keyDown(key)
    game.keyUp(key)
  }
}

it('donne 100 quand chaque maille est bonne et à l’heure', () => {
  const game = new KnittingGame({ garment: BEANIE, hasTool: false })

  knitEverything(game, (index) => (game.stitches[index].type === 'knit' ? 'ArrowLeft' : 'ArrowRight'))

  expect(game.score).toBe(100)
})

it('compte zéro pour une maille du mauvais côté', () => {
  const game = new KnittingGame({ garment: BEANIE, hasTool: false })

  knitEverything(game, (index) => (game.stitches[index].type === 'knit' ? 'ArrowRight' : 'ArrowLeft'))

  expect(game.score).toBe(0)
})

it('donne zéro quand on ne touche à rien', () => {
  const game = new KnittingGame({ garment: BEANIE, hasTool: false })

  knitEverything(game, () => null)

  expect(game.score).toBe(0)
})

it('ignore un appui trop tôt', () => {
  const game = new KnittingGame({ garment: BEANIE, hasTool: false })

  game.press({ x: 10, y: 100 })

  expect(game.results).toEqual([])
})

it('dure plus longtemps pour un gilet que pour un bonnet', () => {
  const getSeconds = (pattern: string) =>
    new KnittingGame({ garment: { ...BEANIE, pattern }, hasTool: false }).secondsLeft

  expect(getSeconds('beanie')).toBeGreaterThan(8)
  expect(getSeconds('cardigan')).toBeGreaterThan(getSeconds('beanie'))
  expect(getSeconds('cardigan')).toBeLessThan(31)
})

it('va plus vite en soie qu’en coton', () => {
  const getSeconds = (fabric: string) =>
    new KnittingGame({ garment: { ...BEANIE, fabric }, hasTool: false }).secondsLeft

  expect(getSeconds('silk')).toBeLessThan(getSeconds('cotton'))
  expect(getSeconds('silk')).toBeGreaterThan(8)
})
