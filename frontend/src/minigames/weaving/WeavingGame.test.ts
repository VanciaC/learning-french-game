import { expect, it } from 'vitest'
import type { Garment } from '../../types/Sewing'
import { getDraft, type Pedal } from './draft'
import { getFeel } from './fabrics'
import { WeavingGame, ZONE } from './WeavingGame'

const CUSHION: Garment = {
  pattern: 'cushion',
  fabric: 'linen',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
}

const FRAME = 1 / 60
const KEYS: Record<Pedal, string> = { left: 'ArrowLeft', right: 'ArrowRight' }
const OTHER: Record<Pedal, Pedal> = { left: 'right', right: 'left' }

function tap(game: WeavingGame, key: string) {
  game.keyDown(key)
  game.keyUp(key)
}

/** Tisse tous les rangs, et tasse dès que la navette entre dans la zone verte, à « gap » pixels près. */
function weaveEverything(game: WeavingGame, gap = 0, choosePedal = (pedal: Pedal) => pedal) {
  while (game.score === null) {
    if (!game.pedal) tap(game, KEYS[choosePedal(game.draft[game.rows.length].pedal)])
    game.update(FRAME)
    if (game.pedal && game.travelled >= ZONE - game.tolerance + gap) tap(game, ' ')
  }
}

it('donne 100 avec la bonne pédale et le peigne au bon moment', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })

  weaveEverything(game)

  expect(game.score).toBe(100)
  expect(game.rows).toHaveLength(10)
})

it('donne zéro quand on se trompe toujours de pédale', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })

  weaveEverything(game, 0, (pedal) => OTHER[pedal])

  expect(game.score).toBe(0)
})

it('donne zéro quand on tasse avant que la navette soit passée', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })

  weaveEverything(game, -60)

  expect(game.score).toBe(0)
})

it('rate le rang quand la navette tombe du métier', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })

  tap(game, KEYS[game.draft[0].pedal])
  for (let frame = 0; frame < 60 * 5 && game.rows.length === 0; frame++) game.update(FRAME)

  expect(game.rows).toHaveLength(1)
  expect(game.rows[0].quality).toBe(0)
  expect(game.rows[0].gap).toBeGreaterThan(0)
})

it('ne tasse rien tant qu’aucune pédale n’est enfoncée', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })

  tap(game, ' ')

  expect(game.rows).toHaveLength(0)
})

it('ne change pas de pédale pendant que la navette passe', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })

  game.press({ x: 20, y: 180 })
  game.press({ x: 300, y: 180 })

  expect(game.pedal).toBe('left')
})

it('n’enchaîne pas les rangs quand on garde une touche appuyée', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })

  game.keyDown('ArrowLeft')
  tap(game, ' ')
  game.keyDown('ArrowLeft')

  expect(game.rows).toHaveLength(1)
  expect(game.pedal).toBeNull()
})

it('donne zéro quand le temps passe sans rien tisser', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })

  game.update(120)

  expect(game.score).toBe(0)
})

it('laisse le temps de tout tisser, même en soie', () => {
  const game = new WeavingGame({ garment: { ...CUSHION, pattern: 'blanket', fabric: 'silk' }, hasTool: false })

  weaveEverything(game)

  expect(game.score).toBe(100)
  expect(game.secondsLeft).toBeGreaterThan(8)
})

it('est plus long et plus serré pour un plaid', () => {
  const cushion = new WeavingGame({ garment: CUSHION, hasTool: false })
  const blanket = new WeavingGame({ garment: { ...CUSHION, pattern: 'blanket' }, hasTool: false })

  expect(blanket.draft.length).toBeGreaterThan(cushion.draft.length)
  expect(blanket.tolerance).toBeLessThan(cushion.tolerance)
})

it('change de motif selon le tirage', () => {
  const getPedals = (draw: number) => getDraft('blanket', () => draw).map(({ pedal }) => pedal)

  expect(getPedals(0)).not.toEqual(getPedals(0.99))
})

it('accélère du premier au dernier rang', () => {
  const speeds = getDraft('cushion', () => 0.5).map(({ speed }) => speed)

  expect(speeds).toEqual([...speeds].sort((a, b) => a - b))
  expect(speeds.at(-1)).toBeGreaterThan(speeds[0] * 1.4)
})

it('change de motif au milieu du plaid', () => {
  const pedals = getDraft('blanket', () => 0).map(({ pedal }) => pedal)

  expect(pedals.slice(0, 7)).toEqual(['left', 'right', 'left', 'left', 'right', 'left', 'right'])
  expect(pedals.slice(7)).toEqual(['left', 'right', 'left', 'right', 'right', 'left', 'left'])
})

it('rate le rang quand on met trop de temps à choisir la pédale', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })

  for (let frame = 0; frame < 60 * 1.5; frame++) game.update(FRAME)

  expect(game.rows).toEqual([expect.objectContaining({ quality: 0 })])
  expect(game.patience).toBeLessThan(1)
})

it('fait avancer la navette autrement dans chaque tissu', () => {
  const getPaces = (fabric: string) => [0, 0.1, 0.5, 1].map((ratio) => getFeel(fabric).getPace(ratio))
  const [cotton, linen, merino, silk] = ['cotton', 'linen', 'merino', 'silk'].map(getPaces)

  expect(new Set(cotton).size).toBe(1)
  expect(linen[1]).toBeGreaterThan(linen[0])
  expect(merino[2]).toBeLessThan(merino[0])
  expect(silk).toEqual([...silk].sort((a, b) => a - b))
})

it('peut toujours atteindre la zone verte, quel que soit le tissu', () => {
  for (const fabric of ['cotton', 'linen', 'merino', 'silk']) {
    const game = new WeavingGame({ garment: { ...CUSHION, pattern: 'blanket', fabric }, hasTool: false })

    weaveEverything(game)

    expect(game.score).toBe(100)
  }
})

it('pardonne deux rangs ratés, mais pas trois', () => {
  const getScoreWith = (misses: number) => {
    const game = new WeavingGame({ garment: CUSHION, hasTool: false })
    weaveEverything(game, 0, (pedal) => (game.rows.length < misses ? OTHER[pedal] : pedal))

    return game.score
  }

  expect(getScoreWith(2)).toBe(80)
  expect(getScoreWith(3)).toBe(49)
})

it('laisse plus de marge avec le rouet', () => {
  const without = new WeavingGame({ garment: CUSHION, hasTool: false })
  const withTool = new WeavingGame({ garment: CUSHION, hasTool: true })

  expect(withTool.tolerance).toBeGreaterThan(without.tolerance)
  expect(withTool.secondsLeft).toBeGreaterThan(without.secondsLeft)
})
