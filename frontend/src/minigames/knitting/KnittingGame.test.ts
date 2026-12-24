import { expect, it } from 'vitest'
import type { Garment } from '../../types/Sewing'
import { getChart } from './chart'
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

function createGame(garment: Partial<Garment> = {}, hasTool = false) {
  return new KnittingGame({ garment: { ...BEANIE, ...garment }, hasTool })
}

/** Fait les quatre gestes d'une maille à la souris, à « gap » pixels des ronds. */
function knitStitch(game: KnittingGame, gap = 0) {
  const { moves } = game
  if (!game.isHolding) game.press(game.tip)
  moves.forEach(({ point }) => game.moveTo({ x: point.x, y: point.y + gap }))
}

function knitEverything(game: KnittingGame, gap = 0) {
  for (let stitch = 0; stitch < 100 && game.score === null; stitch++) knitStitch(game, gap)
}

function tap(game: KnittingGame, key: string) {
  game.keyDown(key)
  game.keyUp(key)
}

/** Commence une maille, puis lâche l'aiguille. */
function dropStitch(game: KnittingGame) {
  game.press(game.moves[0].point)
  game.release()
}

function wait(game: KnittingGame, seconds: number) {
  for (let frame = 0; frame < seconds * 60; frame++) game.update(FRAME)
}

it('donne 100 quand chaque geste passe dans les ronds', () => {
  const game = createGame()

  knitEverything(game)

  expect(game.score).toBe(100)
  expect(game.results).toHaveLength(8)
})

it('enlève des points quand on passe à côté des ronds', () => {
  const game = createGame()

  knitEverything(game, 14)

  expect(game.score).toBeLessThan(100)
  expect(game.score).toBeGreaterThan(30)
})

it('se joue aussi avec les flèches', () => {
  const game = createGame()

  while (game.score === null) tap(game, game.moves[game.moveIndex].key)

  expect(game.score).toBe(100)
})

it('compte un geste raté quand on se trompe de flèche', () => {
  const game = createGame()
  const [first, ...others] = game.moves

  tap(game, first.key === 'ArrowLeft' ? 'ArrowDown' : 'ArrowLeft')
  others.forEach(({ key }) => tap(game, key))

  expect(game.results).toEqual([0.75])
})

it('ne compte qu’une fois une touche gardée appuyée', () => {
  const game = createGame()

  for (let repeat = 0; repeat < 10; repeat++) game.keyDown('ArrowLeft')

  expect(game.moveIndex).toBe(1)
})

it('fait tomber la maille quand on lâche l’aiguille au milieu', () => {
  const game = createGame()

  dropStitch(game)

  expect(game.run).toBe(0)
  expect(game.results).toEqual([])
})

it('ne fait rien tomber quand on lâche avant d’avoir piqué', () => {
  const game = createGame()

  game.press(game.tip)
  game.release()

  expect(game.run).toBeNull()
})

it('rattrape une maille qui file en appuyant dessus', () => {
  const game = createGame()

  dropStitch(game)
  wait(game, 0.5)
  game.press(game.runPoint)

  expect(game.results).toEqual([0.5])

  knitEverything(game)
  expect(game.hasBigMistake).toBe(false)
})

it('pardonne deux mailles perdues, mais pas trois', () => {
  const getScoreWith = (misses: number) => {
    const game = createGame()
    while (game.results.length < misses) {
      dropStitch(game)
      while (game.run !== null) game.update(FRAME)
    }
    knitEverything(game)

    return game.score
  }

  expect(getScoreWith(2)).toBe(75)
  expect(getScoreWith(3)).toBe(49)
})

it('donne zéro quand on ne touche à rien', () => {
  const game = createGame()

  while (game.score === null) game.update(FRAME)

  expect(game.score).toBe(0)
})

it('a des ronds plus grands et plus de temps avec les aiguilles en bambou', () => {
  expect(createGame({}, true).tolerance).toBeGreaterThan(createGame().tolerance)
  expect(createGame({}, true).secondsLeft).toBeGreaterThan(createGame().secondsLeft)
})

it('demande plus de mailles pour un gilet que pour un bonnet', () => {
  expect(getChart('cardigan').length).toBeGreaterThan(getChart('beanie').length)
})

it('change de motif selon le tirage', () => {
  expect(getChart('cardigan', () => 0)).not.toEqual(getChart('cardigan', () => 0.99))
})
