import { getColor } from '../../shop/colors'
import type { Point } from '../MiniGame'
import { createPixelPen, INK, shade, type PixelPen } from '../pixels'
import type { Pedal } from './draft'
import { ZONE, type WeavingGame } from './WeavingGame'

/** left : la place de la navette avant le premier rang. */
const LEFT = 30
const CLOTH = { x: 50, width: 160, bottom: 148 }
const FELL_Y = 98
const SHUTTLE_Y = 82
const REED = { rest: 46, down: 88 }
const ROW_HEIGHT = 7
const VISIBLE_ROWS = 7
const WARP_GAP = 8
const WARP_COUNT = CLOTH.width / WARP_GAP
const BOARD = { x: 266, y: 8, width: 48, height: 142 }
const PANEL_Y = 156

const GREEN = '#9ccc62'
const GOLD = '#f0cf6a'
const RED = '#c8566a'
const WOOD = '#a87850'
const DARK_WOOD = '#80563c'
const WARP = '#fbf0d4'
const LOW_WARP = '#b9a98c'

export function drawWeaving(ctx: CanvasRenderingContext2D, game: WeavingGame) {
  const pen = createPixelPen(ctx)

  pen.rect(0, 0, 320, 200, '#a9bc9c')
  drawFrame(pen)
  drawZone(pen, game)
  drawWarp(pen, game, false)
  drawCloth(pen, game)
  drawWeft(pen, game)
  drawShuttle(pen, game)
  drawWarp(pen, game, true)
  drawHeddles(pen, game)
  drawReed(pen, game)
  pen.box(8, 147, 244, 7, WOOD)
  drawDraft(pen, game)
  drawControls(pen, game)
}

/** Un rang sur deux, la navette repart dans l'autre sens. */
function getShuttleX({ rows, travelled }: WeavingGame): number {
  return rows.length % 2 === 0 ? LEFT + travelled : LEFT + ZONE - travelled
}

function isRaised(column: number, pedal: Pedal | null): boolean {
  return pedal !== null && (column % 2 === 0) === (pedal === 'left')
}

function drawFrame(pen: PixelPen) {
  pen.box(4, 4, 10, 150, DARK_WOOD)
  pen.box(246, 4, 10, 150, DARK_WOOD)
  pen.rect(14, 8, 232, 140, '#8ea383')
  pen.box(1, 4, 258, 9, WOOD)
  pen.rect(2, 6, 256, 2, '#c79c6e')
}

/** La zone verte, du côté où la navette arrive. */
function drawZone(pen: PixelPen, game: WeavingGame) {
  if (game.score !== null) return
  const x = game.rows.length % 2 === 0 ? LEFT + ZONE : LEFT

  pen.rect(x - game.tolerance, SHUTTLE_Y - 9, 2 * game.tolerance, 18, GREEN)
}

/** Les fils levés passent devant la navette, les autres derrière : c'est la foule. */
function drawWarp(pen: PixelPen, { pedal, feel }: WeavingGame, raised: boolean) {
  for (let column = 0; column < WARP_COUNT; column++) {
    if (isRaised(column, pedal) !== raised) continue

    const x = CLOTH.x + column * WARP_GAP + 3
    if (raised) {
      pen.rect(x - 1, 13, feel.thread + 2, FELL_Y - 13, INK)
      pen.rect(x, 13, feel.thread, FELL_Y - 13, '#fffaf0')
    } else {
      pen.rect(x, 13, feel.thread, CLOTH.bottom - 13, pedal ? LOW_WARP : WARP)
    }
  }
}

/** Le tissu descend à chaque rang, comme s'il s'enroulait en bas du métier. */
function drawCloth(pen: PixelPen, { garment, rows }: WeavingGame) {
  const visible = rows.slice(-VISIBLE_ROWS)

  visible.forEach(({ pedal, quality, gap }, position) => {
    const number = rows.length - visible.length + position
    const y = FELL_Y + (visible.length - 1 - position) * ROW_HEIGHT
    const isStripe = number % 5 === 2
    const { hex } = getColor(isStripe && garment.accentColor ? garment.accentColor : garment.color)

    pen.rect(CLOTH.x - 1, y, CLOTH.width + 2, ROW_HEIGHT, INK)
    pen.rect(CLOTH.x, y, CLOTH.width, ROW_HEIGHT - 1, hex)
    for (let column = 0; column < WARP_COUNT; column++) {
      if (isRaised(column, pedal)) pen.rect(CLOTH.x + column * WARP_GAP + 2, y, 4, ROW_HEIGHT - 1, shade(hex, 0.55))
      else pen.rect(CLOTH.x + column * WARP_GAP, y + ROW_HEIGHT - 2, WARP_GAP, 1, shade(hex, -0.25))
    }
    drawTexture(pen, garment.fabric, hex, y, number)
    if (quality < 0.6) drawMistake(pen, { x: number % 2 === 0 ? CLOTH.x + CLOTH.width : CLOTH.x, y }, hex, gap, number)
  })
}

/** Ce qui permet de reconnaître chaque tissu au premier coup d'œil. */
function drawTexture(pen: PixelPen, fabric: string, hex: string, y: number, number: number) {
  const right = CLOTH.x + CLOTH.width

  if (fabric === 'linen') {
    for (let x = CLOTH.x + ((number * 13) % 17); x < right - 15; x += 21) {
      pen.rect(x, y + 1, 9, 2, shade(hex, -0.4))
      pen.rect(x + 11, y + 4, 4, 1, shade(hex, -0.4))
    }
  }
  if (fabric === 'merino') {
    for (let x = CLOTH.x; x < right; x += 4) {
      const isUp = (x / 2 + number) % 4 === 0

      pen.rect(x, isUp ? y - 1 : y + ROW_HEIGHT - 2, 2, 2, shade(hex, 0.4))
    }
    for (const x of [CLOTH.x - 4, right + 1]) pen.rect(x, y + 1 + (number % 3), 3, 2, shade(hex, 0.4))
  }
  if (fabric === 'silk') {
    for (let x = CLOTH.x + ((number * 6) % 40); x < right - 14; x += 40) {
      pen.rect(x, y, 14, ROW_HEIGHT - 1, shade(hex, 0.6))
      pen.rect(x + 4, y, 5, ROW_HEIGHT - 1, '#fffaf0')
    }
  }
}

/** Trop tard, une boucle dépasse du bord. Sinon, il manque du fil dans le rang. */
function drawMistake(pen: PixelPen, side: Point, hex: string, gap: number, number: number) {
  if (gap > 0) {
    pen.rect(side.x - 6, side.y - 1, 13, 8, INK)
    pen.rect(side.x - 5, side.y, 11, 6, hex)
    pen.rect(side.x - 2, side.y + 2, 5, 2, '#8ea383')
    return
  }

  const x = CLOTH.x + 16 + ((number * 5) % 11) * WARP_GAP
  pen.rect(x, side.y, 40, ROW_HEIGHT - 1, INK)
  for (let column = 0; column < 5; column++) pen.rect(x + 3 + column * WARP_GAP, side.y, 2, ROW_HEIGHT - 1, WARP)
}

/** Le fil que la navette laisse derrière elle, encore en biais. */
function drawWeft(pen: PixelPen, game: WeavingGame) {
  if (!game.pedal) return
  const { hex } = getColor(game.garment.color)
  const start = { x: game.rows.length % 2 === 0 ? CLOTH.x : CLOTH.x + CLOTH.width, y: FELL_Y - 2 }
  const end = { x: getShuttleX(game), y: SHUTTLE_Y }

  pen.line(start, end, game.feel.thread + 2, INK)
  pen.line(start, end, game.feel.thread, hex)
}

function drawShuttle(pen: PixelPen, game: WeavingGame) {
  if (game.score !== null) return
  const x = getShuttleX(game)

  pen.rect(x - 14, SHUTTLE_Y - 5, 29, 11, INK)
  pen.rect(x - 19, SHUTTLE_Y - 2, 39, 5, INK)
  pen.rect(x - 13, SHUTTLE_Y - 4, 27, 9, '#e0ac4a')
  pen.rect(x - 18, SHUTTLE_Y - 1, 37, 3, '#e0ac4a')
  pen.rect(x - 7, SHUTTLE_Y - 2, 15, 5, getColor(game.garment.color).hex)
}

/** Les deux lames : la pédale en lève une et baisse l'autre. */
function drawHeddles(pen: PixelPen, { pedal }: WeavingGame) {
  for (const [side, rest] of [['left', 21], ['right', 33]] as const) {
    const y = rest + (pedal === null ? 0 : pedal === side ? -4 : 4)

    pen.box(40, y, 180, 6, pedal === side ? GOLD : '#c79c6e')
  }
}

/** Le peigne : il tape le bord du tissu, puis remonte. */
function drawReed(pen: PixelPen, { beat }: WeavingGame) {
  const y = REED.rest + (REED.down - REED.rest) * Math.sin(beat * Math.PI)

  pen.box(34, y, 192, 5, DARK_WOOD)
  pen.box(34, y + 11, 192, 5, DARK_WOOD)
  for (let x = 38; x < 224; x += 4) pen.rect(x, y + 5, 1, 6, INK)
}

/** Le carton ne montre que deux rangs d'avance. La ligne jaune se vide quand on tarde à choisir. */
function drawDraft(pen: PixelPen, { draft, rows, score, patience }: WeavingGame) {
  pen.box(BOARD.x, BOARD.y, BOARD.width, BOARD.height, '#fdf4dc')
  const current = rows.length
  const first = current - 5

  draft.slice(Math.max(0, first), current + 3).forEach(({ pedal }, position) => {
    const index = Math.max(0, first) + position
    const y = BOARD.y + 5 + (index - first) * 17
    const row = rows[index]

    if (index === current && score === null) pen.rect(BOARD.x + 2, y - 2, (BOARD.width - 4) * patience, 17, GOLD)
    for (const side of ['left', 'right'] as const) {
      const x = BOARD.x + (side === 'left' ? 8 : 26)
      const color = !row ? '#43686a' : row.quality === 1 ? GREEN : row.quality > 0 ? GOLD : RED

      pen.box(x, y, 14, 13, pedal === side ? color : '#f6e7c4')
    }
  })
}

function drawControls(pen: PixelPen, game: WeavingGame) {
  drawPedal(pen, 4, game.pedal === 'left')
  drawPedal(pen, 216, game.pedal === 'right')

  const isDown = game.beat > 0.4
  const isReady = game.pedal !== null && Math.abs(game.travelled - ZONE) <= game.tolerance
  const top = PANEL_Y + (isDown ? 3 : 0)
  pen.box(110, top, 100, 41 - (isDown ? 3 : 0), isReady ? GREEN : '#fdf4dc')
  pen.box(128, top + 9, 64, 5, DARK_WOOD)
  pen.box(128, top + 25, 64, 5, DARK_WOOD)
  for (let x = 132; x < 190; x += 5) pen.rect(x, top + 13, 2, 13, INK)
}

function drawPedal(pen: PixelPen, x: number, isDown: boolean) {
  const top = PANEL_Y + (isDown ? 5 : 0)

  pen.box(x, top, 100, 41 - (isDown ? 5 : 0), isDown ? GOLD : '#fdf4dc')
  pen.box(x + 34, top + 5, 32, 29 - (isDown ? 3 : 0), WOOD)
  for (let y = top + 10; y < top + 28; y += 6) pen.rect(x + 38, y, 24, 2, DARK_WOOD)
}
