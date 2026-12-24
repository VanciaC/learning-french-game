import { getColor } from '../../shop/colors'
import type { Point } from '../MiniGame'
import { createPixelPen, INK, shade, type PixelPen } from '../pixels'
import type { StitchType } from './chart'
import { LOOP, REST } from './gesture'
import type { KnittingGame } from './KnittingGame'

const COLUMNS = 7
const STITCH = { width: 18, height: 14 }
/** L'ouvrage pend sous l'aiguille gauche. */
const WORK = { x: 6, y: 104 }
const CAST_ON_ROWS = 3
const CARD = { x: 172, y: 5, cell: 20 }
const BALL = { x: 292, y: 176 }
const GOLD = '#f0cf6a'
const RED = '#c8566a'
const COLORS: Record<StitchType, string> = { knit: '#43686a', purl: '#a2452f' }
const NEEDLE = '#e8c98f'

export function drawKnitting(ctx: CanvasRenderingContext2D, game: KnittingGame) {
  const pen = createPixelPen(ctx)

  pen.rect(0, 0, 320, 200, '#c79c6e')
  for (let y = 0; y < 200; y += 25) pen.rect(0, y, 320, 1, '#a87850')

  drawWork(pen, game)
  drawLeftNeedle(pen, game)
  drawGuide(pen, game)
  drawYarn(pen, game)
  drawRightNeedle(pen, game)
  drawChart(pen, game)
  if (game.run !== null) drawRun(pen, game)
}

function getHex({ garment }: KnittingGame, row: number): string {
  return getColor(row % 2 === 1 && garment.accentColor ? garment.accentColor : garment.color).hex
}

/** L'ouvrage grandit vers le haut : le rang en cours touche l'aiguille gauche. */
function drawWork(pen: PixelPen, game: KnittingGame) {
  const { chart, results } = game
  const row = Math.min(Math.ceil(chart.length / COLUMNS) - 1, Math.floor(results.length / COLUMNS))

  for (let line = 0; line < CAST_ON_ROWS + row + 1; line++) {
    const number = row - line
    const y = WORK.y + line * STITCH.height
    if (y > 196) break

    for (let column = 0; column < COLUMNS; column++) {
      const index = number * COLUMNS + column
      const isDone = number < 0 || index < results.length
      const place = { x: WORK.x + column * STITCH.width, y }
      const hex = getHex(game, number + CAST_ON_ROWS)

      if (!isDone) continue
      pen.rect(place.x - 1, place.y - 1, STITCH.width + 2, STITCH.height + 2, INK)
      pen.rect(place.x, place.y, STITCH.width, STITCH.height, shade(hex, -0.2))
      if (number >= 0 && results[index] === 0) drawLadder(pen, place)
      else drawStitch(pen, number < 0 ? 'knit' : chart[index], place, hex, number < 0 ? 1 : results[index])
    }
  }
}

function drawStitch(pen: PixelPen, type: StitchType, { x, y }: Point, hex: string, quality: number) {
  const light = shade(hex, 0.25)
  /** Une maille mal faite est de travers. */
  const slip = quality < 0.7 ? 3 : 0

  if (type === 'purl') {
    pen.rect(x + 1, y + 2 + slip, 8, 4, light)
    pen.rect(x + 9, y + 2, 8, 4, light)
    pen.rect(x + 1, y + 8, STITCH.width - 2, 4, hex)
    return
  }
  pen.line({ x: x + 4, y: y + 2 + slip }, { x: x + 8, y: y + 11 }, 4, hex)
  pen.line({ x: x + 14, y: y + 2 }, { x: x + 10, y: y + 11 }, 4, light)
}

/** Une maille perdue : il ne reste que des barreaux. */
function drawLadder(pen: PixelPen, { x, y }: Point) {
  pen.rect(x, y, STITCH.width, STITCH.height, INK)
  for (let step = 2; step < STITCH.height; step += 5) pen.rect(x + 3, y + step, STITCH.width - 6, 2, '#fbf0d4')
}

/** Les mailles qui attendent, serrées sur l'aiguille gauche. */
function drawLeftNeedle(pen: PixelPen, game: KnittingGame) {
  const { chart, results, score, moveIndex, run } = game
  const start = { x: -4, y: LOOP.y - 10 }
  const end = { x: LOOP.x + 14, y: LOOP.y - 10 }
  const waiting = Math.min(9, chart.length - results.length - 1)
  const { hex } = getColor(game.garment.color)

  for (let index = 1; index <= waiting; index++) drawLoop(pen, { x: LOOP.x - 8 - index * 17, y: LOOP.y }, 7, hex)
  drawStick(pen, start, end)
  pen.rect(end.x, end.y - 1, 5, 3, INK)
  if (score !== null || run !== null) return

  const isPulled = moveIndex === 3
  drawLoop(pen, isPulled ? { x: LOOP.x + 14, y: LOOP.y + 4 } : LOOP, 13, hex)
}

function drawLoop(pen: PixelPen, center: Point, radius: number, hex: string) {
  for (let step = 0; step < 40; step++) {
    const angle = (step / 40) * Math.PI * 2
    const x = center.x + radius * 0.7 * Math.cos(angle)
    const y = center.y + radius * Math.sin(angle)
    pen.rect(x - 2, y - 2, 5, 5, INK)
  }
  for (let step = 0; step < 40; step++) {
    const angle = (step / 40) * Math.PI * 2
    pen.rect(center.x + radius * 0.7 * Math.cos(angle) - 1, center.y + radius * Math.sin(angle) - 1, 3, 3, hex)
  }
}

/** Les ronds du geste : le jaune maintenant, les clairs après. */
function drawGuide(pen: PixelPen, { moves, moveIndex, tolerance, tip, score, run }: KnittingGame) {
  if (score !== null || run !== null) return

  let from = moveIndex === 0 ? tip : moves[moveIndex - 1].point
  moves.slice(moveIndex).forEach(({ point }) => {
    drawDots(pen, from, point)
    from = point
  })
  moves.slice(moveIndex).forEach(({ point, key }, position) => {
    const radius = Math.round(tolerance)
    pen.disc(point, radius + 1, INK)
    pen.disc(point, radius, position === 0 ? GOLD : '#f6e7c4')
    drawArrow(pen, point, key)
  })
}

function drawDots(pen: PixelPen, from: Point, to: Point) {
  const count = Math.floor(Math.hypot(to.x - from.x, to.y - from.y) / 8)
  for (let step = 1; step < count; step++) {
    pen.rect(from.x + ((to.x - from.x) * step) / count - 1, from.y + ((to.y - from.y) * step) / count - 1, 3, 3, '#fdf4dc')
  }
}

function drawArrow(pen: PixelPen, { x, y }: Point, key: string) {
  const isVertical = key === 'ArrowUp' || key === 'ArrowDown'
  const side = key === 'ArrowUp' || key === 'ArrowLeft' ? -1 : 1

  for (let step = 0; step < 4; step++) {
    const width = 7 - step * 2
    if (isVertical) pen.rect(x - (width - 1) / 2, y + side * step, width, 1, INK)
    else pen.rect(x + side * step, y - (width - 1) / 2, 1, width, INK)
  }
}

/** Le fil part de la pelote, et s'enroule autour de l'aiguille au deuxième geste. */
function drawYarn(pen: PixelPen, { garment, tip, moveIndex, moves, run }: KnittingGame) {
  const { hex } = getColor(garment.color)

  pen.disc({ x: BALL.x, y: BALL.y }, 19, INK)
  pen.disc({ x: BALL.x, y: BALL.y }, 18, hex)
  for (const shift of [-9, -2, 5]) {
    pen.line({ x: BALL.x - 13, y: BALL.y + shift }, { x: BALL.x + 11, y: BALL.y + shift + 6 }, 2, shade(hex, 0.3))
  }
  if (run !== null) return

  const path = [{ x: BALL.x - 10, y: BALL.y - 14 }]
  if (moveIndex >= 2) path.push(moves[1].point)
  path.push(tip)
  for (let index = 1; index < path.length; index++) pen.line(path[index - 1], path[index], 4, INK)
  for (let index = 1; index < path.length; index++) pen.line(path[index - 1], path[index], 2, hex)
}

/** L'aiguille droite suit le doigt ou la souris, avec les mailles déjà tricotées. */
function drawRightNeedle(pen: PixelPen, game: KnittingGame) {
  const { tip, results, score } = game
  const point = score === null ? tip : REST
  const end = { x: point.x + 150, y: point.y + 40 }

  drawStick(pen, point, end)
  pen.rect(point.x - 3, point.y - 2, 5, 3, INK)
  for (let index = 0; index < Math.min(5, results.length); index++) {
    const x = point.x + 34 + index * 15
    drawLoop(pen, { x, y: point.y + (x - point.x) * 0.267 + 5 }, 7, getColor(game.garment.color).hex)
  }
}

function drawStick(pen: PixelPen, from: Point, to: Point) {
  pen.line(from, to, 8, INK)
  pen.line(from, to, 6, NEEDLE)
  pen.line({ x: from.x, y: from.y - 1 }, { x: to.x, y: to.y - 1 }, 1, '#fdf4dc')
}

/** La grille : la maille en cours est en jaune, et la case se vide avec le temps. */
function drawChart(pen: PixelPen, { chart, results, patience, score }: KnittingGame) {
  const first = Math.max(0, results.length - 2)

  pen.box(CARD.x, CARD.y, 7 * CARD.cell + 4, CARD.cell + 4, '#fdf4dc')
  chart.slice(first, first + 7).forEach((type, position) => {
    const index = first + position
    const x = CARD.x + 2 + position * CARD.cell
    const result = results[index]

    if (index === results.length && score === null) pen.rect(x, CARD.y + 2, CARD.cell * patience, CARD.cell, GOLD)
    if (result !== undefined) pen.rect(x, CARD.y + 2, CARD.cell, CARD.cell, result === 1 ? '#b9dc92' : result > 0 ? '#f7e3a6' : RED)
    drawSymbol(pen, type, x + CARD.cell / 2, CARD.y + 2 + CARD.cell / 2)
  })
}

function drawSymbol(pen: PixelPen, type: StitchType, x: number, y: number) {
  const color = COLORS[type]
  if (type === 'purl') return pen.rect(x - 6, y - 2, 12, 4, color)

  pen.line({ x: x - 5, y: y - 5 }, { x, y: y + 5 }, 3, color)
  pen.line({ x: x + 5, y: y - 5 }, { x, y: y + 5 }, 3, color)
}

/** La maille tombée file vers le bas : il faut l'attraper avant la fin de l'ouvrage. */
function drawRun(pen: PixelPen, game: KnittingGame) {
  const { x, y } = game.runPoint

  pen.rect(x - 9, WORK.y - 2, 18, y - WORK.y, INK)
  for (let step = WORK.y + 2; step < y - 4; step += 6) pen.rect(x - 6, step, 12, 2, '#fbf0d4')
  pen.disc({ x, y }, 19, INK)
  pen.disc({ x, y }, 18, GOLD)
  drawLoop(pen, { x, y }, 10, getColor(game.garment.color).hex)

  /** Le crochet, prêt à remonter la maille. */
  pen.line({ x: x + 26, y: y - 4 }, { x: x + 70, y: y - 26 }, 6, INK)
  pen.line({ x: x + 26, y: y - 4 }, { x: x + 70, y: y - 26 }, 4, '#d8dde0')
  pen.rect(x + 20, y - 4, 8, 4, INK)
  pen.rect(x + 20, y - 8, 4, 5, INK)
}
