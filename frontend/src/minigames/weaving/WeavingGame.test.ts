import { expect, it, vi } from 'vitest'
import type { Garment } from '../../types/Sewing'
import { getDraft, type Pedal } from './draft'
import { getFeel } from './fabrics'
import { COUNT_IN, writeSong, type Cue, type Gesture } from './song'
import { WeavingGame } from './WeavingGame'

const CUSHION: Garment = {
  pattern: 'cushion',
  fabric: 'linen',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
}

const FRAME = 1 / 60
const FABRICS = ['cotton', 'linen', 'merino', 'silk']
const KEYS: Record<Gesture, string> = { left: 'ArrowLeft', right: 'ArrowRight', comb: ' ' }

function tap(game: WeavingGame, gesture: Gesture) {
  game.keyDown(KEYS[gesture])
  game.keyUp(KEYS[gesture])
}

/** Joue tous les gestes avec « gap » secondes d'écart. choose peut en changer un, ou l'oublier avec null. */
function weaveEverything(
  game: WeavingGame,
  gap = 0,
  choose: (cue: Cue, index: number) => Gesture | null = ({ gesture }) => gesture,
) {
  let next = 0

  while (game.score === null) {
    game.update(FRAME)
    const cue = game.song.cues[next]
    if (!cue || game.time < cue.time + gap) continue

    const gesture = choose(cue, next)
    if (gesture) tap(game, gesture)
    next++
  }
}

it.each(FABRICS)('donne 100 quand on suit le rythme (%s)', (fabric) => {
  for (const pattern of ['cushion', 'blanket']) {
    const game = new WeavingGame({ garment: { ...CUSHION, pattern, fabric }, hasTool: false })

    weaveEverything(game)

    expect(game.score).toBe(100)
    expect(game.hasBigMistake).toBe(false)
  }
})

it('enlève des points quand on est un peu en retard', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })

  weaveEverything(game, game.tolerance + 0.04)

  expect(game.score).toBeGreaterThan(49)
  expect(game.score).toBeLessThan(80)
})

it('perd tous les rangs quand on se trompe toujours de pédale', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })
  const swap: Record<Gesture, Gesture> = { left: 'right', right: 'left', comb: 'comb' }

  weaveEverything(game, 0, ({ gesture }) => swap[gesture])

  expect(game.score).toBe(0)
})

it('donne zéro quand on ne touche à rien', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })

  weaveEverything(game, 0, () => null)

  expect(game.score).toBe(0)
})

it('ne sert à rien de taper partout', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })

  for (let frame = 0; game.score === null; frame++) {
    game.update(FRAME)
    if (frame % 4 === 0) (['left', 'comb', 'right'] as const).forEach((gesture) => tap(game, gesture))
  }

  expect(game.score).toBeLessThan(30)
})

it('laisse taper pendant qu’on compte', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })

  game.update(0.1)
  tap(game, 'comb')
  weaveEverything(game)

  expect(game.score).toBe(100)
})

it('ne compte qu’une fois une touche gardée appuyée', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })

  game.update(game.song.cues[0].time)
  for (let repeat = 0; repeat < 5; repeat++) game.keyDown(KEYS[game.draft[0]])
  game.keyUp(KEYS[game.draft[0]])
  weaveEverything(game, 0, (cue, index) => (index === 0 ? null : cue.gesture))

  expect(game.score).toBe(100)
})

it('ouvre les fils avec la pédale, jusqu’au rang suivant', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })

  game.update(game.song.cues[0].time)
  expect(game.pedal).toBeNull()

  tap(game, game.draft[0])
  expect(game.pedal).toBe(game.draft[0])

  game.update(game.song.bar)
  expect(game.pedal).toBeNull()
  expect(game.rows).toHaveLength(1)
})

it('fait arriver la navette avec le premier coup de peigne', () => {
  const game = new WeavingGame({ garment: CUSHION, hasTool: false })
  const [pedal, comb] = game.song.cues

  game.update((pedal.time + comb.time) / 2)
  expect(game.flight).toBeCloseTo(0.5)

  game.update((comb.time - pedal.time) / 2)
  expect(game.flight).toBeCloseTo(1)
})

it('joue la note du geste, ou une fausse note', () => {
  const playNotes = vi.fn()
  const game = new WeavingGame({ garment: CUSHION, hasTool: false, playNotes })
  const [first] = game.song.cues

  game.update(first.time)
  tap(game, first.gesture)
  expect(playNotes).toHaveBeenLastCalledWith([first.note])

  tap(game, 'comb')
  expect(playNotes).not.toHaveBeenLastCalledWith([first.note])
})

it('pardonne deux rangs ratés, mais pas quatre', () => {
  const getScoreWith = (lostRows: number) => {
    const game = new WeavingGame({ garment: CUSHION, hasTool: false })
    weaveEverything(game, 0, ({ gesture, row }) => (row < lostRows ? null : gesture))

    return game.score
  }

  expect(getScoreWith(2)).toBeGreaterThan(70)
  expect(getScoreWith(4)).toBe(49)
})

it('va moins vite et laisse plus de marge avec le rouet', () => {
  const without = new WeavingGame({ garment: CUSHION, hasTool: false })
  const withTool = new WeavingGame({ garment: CUSHION, hasTool: true })

  expect(withTool.tolerance).toBeGreaterThan(without.tolerance)
  expect(withTool.song.beat).toBeGreaterThan(without.song.beat)
})

it('est plus long et plus serré pour un plaid', () => {
  const cushion = new WeavingGame({ garment: CUSHION, hasTool: false })
  const blanket = new WeavingGame({ garment: { ...CUSHION, pattern: 'blanket' }, hasTool: false })

  expect(blanket.draft.length).toBeGreaterThan(cushion.draft.length)
  expect(blanket.tolerance).toBeLessThan(cushion.tolerance)
})

it('change de motif selon le tirage, et au milieu du plaid', () => {
  expect(getDraft('blanket', () => 0)).not.toEqual(getDraft('blanket', () => 0.99))

  const pedals = getDraft('blanket', () => 0)
  expect(pedals.slice(0, 7)).toEqual(['left', 'right', 'left', 'left', 'right', 'left', 'right'])
  expect(pedals.slice(7)).toEqual(['left', 'right', 'left', 'right', 'right', 'left', 'left'])
})

it('écrit un rythme différent pour chaque pédale et chaque tissu', () => {
  const getRhythm = (pedal: Pedal, fabric: string) => {
    const { cues, bar, beat } = writeSong([pedal], getFeel(fabric), 60)
    expect(cues.every(({ time }) => time < COUNT_IN * beat + bar)).toBe(true)

    return cues.map(({ time }) => time - COUNT_IN * beat).join(' ')
  }
  const rhythms = FABRICS.flatMap((fabric) => [getRhythm('left', fabric), getRhythm('right', fabric)])

  expect(new Set(rhythms).size).toBe(FABRICS.length * 2)
})
