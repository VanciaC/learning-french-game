import { getColor } from '../../shop/colors'
import { drawCloth } from '../drawCloth'
import { createPixelPen, INK, type PixelPen } from '../pixels'
import type { EmbroideryGame } from './EmbroideryGame'
import { CELL, getOrigin } from './grid'
import { COLUMNS } from './motifs'

const CENTER = { x: 160, y: 100 }
const GOLD = '#f0cf6a'
const BRICK = '#a2452f'

export function drawEmbroidery(ctx: CanvasRenderingContext2D, game: EmbroideryGame) {
  const pen = createPixelPen(ctx)
  const { garment, motif, crosses, look, score } = game
  const thread = getColor(garment.threadColor).hex
  const origin = getOrigin(motif.rows)

  drawHoop(ctx, pen, garment.fabric, getColor(garment.color).hex)
  pen.box(origin.x - 3, origin.y - 3, COLUMNS * CELL + 6, motif.rows * CELL + 6, '#dcbf8c')

  for (let cell = 0; cell < motif.rows * COLUMNS; cell++) {
    const column = cell % COLUMNS
    const row = Math.floor(cell / COLUMNS)
    const x = origin.x + column * CELL
    const y = origin.y + row * CELL
    const isInMotif = motif.cells.has(cell)
    const isSewn = crosses.has(cell)

    pen.rect(x, y, CELL, CELL, '#dcbf8c')
    pen.rect(x + 1, y + 1, CELL - 1, CELL - 1, (row + column) % 2 ? '#f6e7c4' : '#fdf4dc')

    if (look > 0 && isInMotif) drawCross(pen, x, y, thread)
    if (look === 0 && isSewn) drawCross(pen, x, y, thread)
    if (score !== null && isSewn !== isInMotif) drawMistake(pen, x, y, isSewn)
  }

  if (look > 0) drawLookBar(pen, look)
  else drawStock(pen, motif.cells.size - crosses.size, thread)
  if (game.cursor && score === null) drawCursor(pen, origin.x + game.cursor.x * CELL, origin.y + game.cursor.y * CELL)
}

function drawHoop(ctx: CanvasRenderingContext2D, pen: PixelPen, fabric: string, hex: string) {
  pen.rect(0, 0, 320, 200, '#c79c6e')
  for (let y = 0; y < 200; y += 25) pen.rect(0, y, 320, 1, '#a87850')

  pen.disc(CENTER, 132, INK)
  pen.disc(CENTER, 130, '#a87850')
  pen.disc(CENTER, 122, INK)

  ctx.save()
  ctx.beginPath()
  ctx.arc(CENTER.x, CENTER.y, 121, 0, Math.PI * 2)
  ctx.clip()
  drawCloth(ctx, fabric, hex, { x: 30, y: -30, width: 260, height: 260 })
  ctx.restore()

  pen.box(286, 91, 20, 18, '#e0ac4a')
  pen.rect(290, 95, 12, 2, '#f7dc93')
}

function drawCross(pen: PixelPen, x: number, y: number, color: string) {
  const strokes = [
    [{ x: x + 7, y: y + 7 }, { x: x + 21, y: y + 21 }],
    [{ x: x + 21, y: y + 7 }, { x: x + 7, y: y + 21 }],
  ]
  for (const [from, to] of strokes) pen.line(from, to, 7, INK)
  for (const [from, to] of strokes) pen.line(from, to, 5, color)
  pen.line(strokes[1][0], strokes[1][1], 1, 'rgb(255 255 255 / 0.45)')
}

/** À la fin : un cadre rouge sur une croix en trop, un rond sur une croix oubliée. */
function drawMistake(pen: PixelPen, x: number, y: number, isExtra: boolean) {
  if (isExtra) return drawFrame(pen, x, y, '#c8566a')

  pen.disc({ x: x + 14, y: y + 14 }, 6, '#c8566a')
  pen.disc({ x: x + 14, y: y + 14 }, 3, '#fdf4dc')
}

function drawCursor(pen: PixelPen, x: number, y: number) {
  drawFrame(pen, x, y, BRICK)
}

function drawFrame(pen: PixelPen, x: number, y: number, color: string) {
  pen.rect(x, y, CELL, 3, color)
  pen.rect(x, y + CELL - 3, CELL, 3, color)
  pen.rect(x, y, 3, CELL, color)
  pen.rect(x + CELL - 3, y, 3, CELL, color)
}

/** Le temps qui reste pour mémoriser, à gauche de la grille. */
function drawLookBar(pen: PixelPen, look: number) {
  pen.box(8, 20, 16, 160, '#fdf4dc')
  pen.rect(10, 22 + 156 * (1 - look), 12, 156 * look, look > 0.3 ? GOLD : BRICK)
}

/** Les croix qu'il reste à poser. */
function drawStock(pen: PixelPen, count: number, color: string) {
  pen.box(5, 20, 26, 160, '#f6e7c4')
  for (let index = 0; index < count; index++) {
    const x = 9 + (index % 2) * 10
    const y = 25 + Math.floor(index / 2) * 12

    pen.rect(x, y, 8, 8, INK)
    pen.rect(x + 1, y + 1, 6, 6, color)
  }
}
