import { getColor } from '../../shop/colors'
import type { Point } from '../MiniGame'
import { createPixelPen, INK, shade, type PixelPen } from '../pixels'
import type { Pedal } from './draft'
import { COUNT_IN, type Gesture } from './song'
import type { WeavingGame } from './WeavingGame'

/** left : la place de la navette avant le premier rang. */
const LEFT = 30
/** Le trajet de la navette, en pixels. */
const ZONE = 200
const CLOTH = { x: 50, width: 160, bottom: 148 }
const FELL_Y = 98
const SHUTTLE_Y = 82
const REED = { rest: 46, down: 88 }
const ROW_HEIGHT = 7
const VISIBLE_ROWS = 7
const WARP_GAP = 8
const WARP_COUNT = CLOTH.width / WARP_GAP
/** La partition descend vers la ligne claire, dans le même ordre que les trois commandes. */
const SHEET = { x: 262, y: 4, width: 56, height: 150, line: 134 }
const LANES: Record<Gesture, number> = { left: 0, comb: 1, right: 2 }
const COLORS: Record<Gesture, string> = { left: '#5b9aa0', comb: '#e0ac4a', right: '#c0694e' }
/** De combien descend un geste en une seconde, et combien de temps sa réponse reste affichée. */
const FALL_SPEED = 66
const FLASH_SECONDS = 0.25
/** Les chiffres du décompte, sur trois colonnes et cinq lignes. */
const DIGITS = ['.#.##..#..#.###', '##...#.#.#..###', '##...#.#...###.', '#.##.####..#..#']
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
  drawSheet(pen, game)
  drawControls(pen, game)
  drawCount(pen, game)
}

/** Un rang sur deux, la navette repart dans l'autre sens. */
function getShuttleX({ row, flight }: WeavingGame): number {
  return isGoingRight(row) ? LEFT + flight * ZONE : LEFT + (1 - flight) * ZONE
}

function isGoingRight(row: number): boolean {
  return Math.max(0, row) % 2 === 0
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
  const x = isGoingRight(game.row) ? LEFT + ZONE : LEFT

  pen.rect(x - 9, SHUTTLE_Y - 9, 18, 18, GREEN)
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
  const start = { x: isGoingRight(game.row) ? CLOTH.x : CLOTH.x + CLOTH.width, y: FELL_Y - 2 }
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

/** Chaque geste descend, et se joue quand il touche la ligne. On peut donc jouer sans le son. */
function drawSheet(pen: PixelPen, { song, answers, time, score, tolerance }: WeavingGame) {
  pen.box(SHEET.x, SHEET.y, SHEET.width, SHEET.height, '#fdf4dc')
  for (const lane of [1, 2]) pen.rect(getLaneX(lane) - 1, SHEET.y + 1, 1, SHEET.height - 2, '#e6d3a8')

  const margin = Math.round(tolerance * FALL_SPEED)
  pen.rect(SHEET.x + 1, SHEET.line - margin, SHEET.width - 2, margin * 2 + 1, '#cfe3b4')
  pen.rect(SHEET.x + 1, SHEET.line, SHEET.width - 2, 1, INK)
  if (score !== null) return

  song.cues.forEach(({ time: due, gesture }, index) => {
    const answer = answers[index]
    const x = getLaneX(LANES[gesture])
    const y = SHEET.line - (due - time) * FALL_SPEED

    if (answer) {
      const isFresh = answer.played !== null ? time - due - answer.gap < FLASH_SECONDS : time - due < FLASH_SECONDS + answer.gap
      const color = answer.quality === 1 ? GREEN : answer.quality > 0 ? GOLD : RED
      if (isFresh) pen.box(x, SHEET.line - 8, 17, 17, color)
      return
    }
    if (y > SHEET.y + 6 && y < SHEET.y + SHEET.height - 6) drawCue(pen, gesture, { x: x + 1, y: y - 4 })
  })
}

function getLaneX(lane: number): number {
  return SHEET.x + 2 + lane * 18
}

/** Une flèche pour les pédales, des dents pour le peigne : on ne se fie pas qu'à la couleur. */
function drawCue(pen: PixelPen, gesture: Gesture, { x, y }: Point) {
  pen.box(x, y, 15, 9, COLORS[gesture])

  if (gesture === 'comb') {
    for (let tooth = 3; tooth < 13; tooth += 2) pen.rect(x + tooth, y + 2, 1, 5, INK)
    return
  }
  for (let step = 0; step < 3; step++) {
    const side = gesture === 'left' ? x + 5 + step : x + 9 - step
    pen.rect(side, y + 4 - step, 1, step * 2 + 1, INK)
  }
}

/** Un, deux, trois, quatre : de quoi prendre le rythme avant le premier rang. */
function drawCount(pen: PixelPen, { time, song }: WeavingGame) {
  const count = Math.floor(time / song.beat)
  if (time === 0 || count >= COUNT_IN) return

  pen.box(104, 48, 52, 68, '#fdf4dc')
  DIGITS[count].split('').forEach((pixel, index) => {
    if (pixel === '#') pen.rect(115 + (index % 3) * 10, 57 + Math.floor(index / 3) * 10, 10, 10, INK)
  })
}

function drawControls(pen: PixelPen, game: WeavingGame) {
  drawPedal(pen, 4, 'left', game.pedal === 'left')
  drawPedal(pen, 216, 'right', game.pedal === 'right')

  const isDown = game.beat > 0
  const top = PANEL_Y + (isDown ? 3 : 0)
  pen.box(110, top, 100, 41 - (isDown ? 3 : 0), isDown ? COLORS.comb : '#fdf4dc')
  pen.rect(111, top + 1, 98, 4, COLORS.comb)
  pen.box(128, top + 9, 64, 5, DARK_WOOD)
  pen.box(128, top + 25, 64, 5, DARK_WOOD)
  for (let x = 132; x < 190; x += 5) pen.rect(x, top + 13, 2, 13, INK)
}

function drawPedal(pen: PixelPen, x: number, side: Pedal, isDown: boolean) {
  const top = PANEL_Y + (isDown ? 5 : 0)

  pen.box(x, top, 100, 41 - (isDown ? 5 : 0), isDown ? COLORS[side] : '#fdf4dc')
  pen.rect(x + 1, top + 1, 98, 4, COLORS[side])
  pen.box(x + 34, top + 8, 32, 26 - (isDown ? 3 : 0), WOOD)
  for (let y = top + 12; y < top + 28; y += 6) pen.rect(x + 38, y, 24, 2, DARK_WOOD)
}
