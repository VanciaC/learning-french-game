import { expect, it } from 'vitest'
import type { Garment } from '../../types/Sewing'
import { getButtonRow } from './buttonRow'
import { ButtonsGame } from './ButtonsGame'

const SHIRT: Garment = {
  pattern: 'shirt',
  fabric: 'cotton',
  color: 'sky-blue',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
}

const FRAME = 1 / 60

function getGap(game: ButtonsGame): number {
  const { x, holes } = game.buttons[game.buttonIndex]

  return Math.abs(game.needleX - x - holes[game.holeIndex].x)
}

/** Joue toute la partie et pique dès que l'aiguille est à la bonne distance du trou. */
function sewEverything(game: ButtonsGame, isRightGap = (gap: number) => gap <= 2) {
  while (game.score === null) {
    game.update(FRAME)
    if (!isRightGap(getGap(game))) continue

    game.press()
    game.release()
  }
}

it('donne 100 quand on pique dans chaque trou', () => {
  const game = new ButtonsGame({ garment: SHIRT, hasTool: false })

  sewEverything(game)

  expect(game.score).toBe(100)
})

it('donne zéro quand on pique à côté des trous, même avec l’outil', () => {
  const game = new ButtonsGame({ garment: SHIRT, hasTool: true })

  sewEverything(game, (gap) => gap > 14 && gap < 18)

  expect(game.stitches).toHaveLength(10)
  expect(game.score).toBe(0)
})

it('ne pique qu’une fois quand on garde le doigt appuyé', () => {
  const game = new ButtonsGame({ garment: SHIRT, hasTool: false })

  game.keyDown(' ')
  game.keyDown(' ')

  expect(game.stitches).toHaveLength(1)
})

it('attend que le tissu ait glissé vers le bouton suivant', () => {
  const game = new ButtonsGame({ garment: SHIRT, hasTool: false })

  for (let press = 0; press < 3; press++) {
    game.press()
    game.release()
  }

  expect(game.stitches).toHaveLength(2)
})

it('donne zéro quand le temps passe sans rien piquer', () => {
  const game = new ButtonsGame({ garment: SHIRT, hasTool: false })

  game.update(60)

  expect(game.score).toBe(0)
})

it('change la place et la vitesse des boutons selon le tirage', () => {
  expect(getButtonRow('coat', () => 0)).not.toEqual(getButtonRow('coat', () => 0.99))
})

it('pardonne deux trous manqués, mais pas trois', () => {
  const getScoreWith = (misses: number) => {
    const game = new ButtonsGame({ garment: SHIRT, hasTool: false })
    sewEverything(game, (gap) => (game.stitches.length < misses ? gap > 20 : gap <= 2))

    return game.score
  }

  expect(getScoreWith(2)).toBe(80)
  expect(getScoreWith(3)).toBe(49)
})
