import { expect, it } from 'vitest'
import type { Garment } from '../../types/Sewing'
import { getFolds } from './folds'
import { IroningGame } from './IroningGame'

const SCARF: Garment = {
  pattern: 'scarf',
  fabric: 'linen',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
}

const FRAME = 1 / 60

/** Repasse tous les plis, et lâche chaque fois à « gap » degrés du milieu de la zone verte. */
function ironEverything(game: IroningGame, gap: number) {
  while (game.score === null) {
    const { target } = game.folds[game.foldIndex]

    game.update(FRAME)
    if (!game.isHeating) game.press()
    if (!game.isHeating || game.heat >= target + gap) game.release()
  }
}

it('donne 100 quand on lâche dans la zone verte', () => {
  const game = new IroningGame({ garment: SCARF, hasTool: false })

  ironEverything(game, 0)

  expect(game.score).toBe(100)
})

it('punit plus un pli trop chaud qu’un pli trop froid', () => {
  const cold = new IroningGame({ garment: SCARF, hasTool: false })
  const burnt = new IroningGame({ garment: SCARF, hasTool: false })

  ironEverything(cold, -8)
  ironEverything(burnt, 6)

  expect(burnt.score).toBeLessThan(cold.score!)
  expect(burnt.results.every(({ isBurnt }) => isBurnt)).toBe(true)
})

it('brûle le pli et s’arrête quand on ne lâche jamais', () => {
  const game = new IroningGame({ garment: SCARF, hasTool: false })

  game.keyDown(' ')
  for (let frame = 0; frame < 60 * 4; frame++) {
    game.update(FRAME)
    game.keyDown(' ')
  }

  expect(game.results).toEqual([{ quality: 0, isBurnt: true }])
})

it('ignore un appui trop court', () => {
  const game = new IroningGame({ garment: SCARF, hasTool: false })

  game.press()
  game.update(FRAME)
  game.release()

  expect(game.results).toHaveLength(0)
})

it('chauffe moins vite et pardonne plus avec le fer à vapeur', () => {
  const without = new IroningGame({ garment: SCARF, hasTool: false })
  const withTool = new IroningGame({ garment: SCARF, hasTool: true })

  expect(withTool.secondsLeft).toBeGreaterThan(without.secondsLeft)
  expect(withTool.zone.to - withTool.zone.from).toBeGreaterThan(without.zone.to - without.zone.from)
})

it('rétrécit la zone verte pour un vêtement ou un tissu plus difficile', () => {
  const getZoneHeight = (garment: Garment) => {
    const { zone } = new IroningGame({ garment, hasTool: false })

    return zone.to - zone.from
  }

  expect(getZoneHeight({ ...SCARF, pattern: 'coat' })).toBeLessThan(getZoneHeight(SCARF))
  expect(getZoneHeight({ ...SCARF, fabric: 'silk' })).toBeLessThan(getZoneHeight(SCARF))
})

it('donne zéro quand le temps passe sans rien repasser', () => {
  const game = new IroningGame({ garment: SCARF, hasTool: false })

  game.update(120)

  expect(game.score).toBe(0)
})

it('change la zone verte et la vitesse selon le tirage', () => {
  expect(getFolds('coat', () => 0)).not.toEqual(getFolds('coat', () => 0.99))
})
