import { expect, it } from 'vitest'
import type { Garment } from '../../types/Sewing'
import { StitchingGame } from './StitchingGame'

const SCRUNCHIE: Garment = {
  pattern: 'scrunchie',
  fabric: 'cotton',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
}

const FRAME = 1 / 60

/** Joue toute la partie. follow : ramène l'aiguille vers la ligne à chaque image. */
function sew(game: StitchingGame, follow: boolean) {
  while (game.score === null) {
    const gap = game.seam.getX(game.sewn) + game.offset
    if (follow && Math.abs(gap) > 2) game.press({ x: gap > 0 ? 320 : 0, y: 100 })
    else game.release()

    game.update(FRAME)
  }
}

it('donne une très bonne note quand on suit la ligne', () => {
  const game = new StitchingGame({ garment: SCRUNCHIE, hasTool: false })

  sew(game, true)

  expect(game.score).toBeGreaterThan(95)
  expect(game.progress).toBe(1)
})

it('donne une mauvaise note quand on ne touche à rien', () => {
  const game = new StitchingGame({ garment: SCRUNCHIE, hasTool: false })

  sew(game, false)

  expect(game.score).toBeLessThan(50)
})

it('avance moins vite avec la machine à coudre', () => {
  const without = new StitchingGame({ garment: SCRUNCHIE, hasTool: false })
  const withTool = new StitchingGame({ garment: SCRUNCHIE, hasTool: true })

  expect(withTool.secondsLeft).toBeGreaterThan(without.secondsLeft)
})

it('va à droite avec la flèche droite et s’arrête quand on relâche', () => {
  const game = new StitchingGame({ garment: SCRUNCHIE, hasTool: false })

  game.keyDown('ArrowRight')
  game.update(FRAME)
  const { offset } = game
  game.keyUp('ArrowRight')
  game.update(FRAME)

  expect(offset).toBeLessThan(0)
  expect(game.offset).toBe(offset)
})

it('dure de 8 à 30 secondes selon le vêtement et le tissu', () => {
  const getSeconds = (pattern: string, fabric: string) =>
    new StitchingGame({ garment: { ...SCRUNCHIE, pattern, fabric }, hasTool: false }).secondsLeft

  expect(getSeconds('scrunchie', 'silk')).toBeGreaterThan(8)
  expect(getSeconds('coat', 'cotton')).toBeLessThan(30)
  expect(getSeconds('coat', 'silk')).toBeLessThan(getSeconds('coat', 'cotton'))
})

it('ne perd que des points quand la couture sort un court instant', () => {
  const game = new StitchingGame({ garment: SCRUNCHIE, hasTool: false })

  game.keyDown('ArrowRight')
  for (let frame = 0; frame < 30; frame++) game.update(FRAME)
  game.keyUp('ArrowRight')
  sew(game, true)

  expect(game.hasBigMistake).toBe(false)
  expect(game.score).toBeLessThan(100)
})

it('reste sous 50 quand la couture sort longtemps de la bande', () => {
  const game = new StitchingGame({ garment: { ...SCRUNCHIE, pattern: 'coat' }, hasTool: true })

  game.keyDown('ArrowRight')
  for (let frame = 0; frame < 150; frame++) game.update(FRAME)
  game.keyUp('ArrowRight')
  sew(game, true)

  expect(game.hasBigMistake).toBe(true)
  expect(game.score).toBe(49)
})
