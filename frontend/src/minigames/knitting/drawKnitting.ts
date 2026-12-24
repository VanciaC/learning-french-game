import { getColor } from '../../shop/colors'
import { createPixelPen, INK, shade, type PixelPen } from '../pixels'
import type { KnittingGame } from './KnittingGame'
import type { StitchType } from './rows'

const FRAME_X = 70
/** Une maille entièrement dans le cadre donne tous les points. */
const SYMBOL_HALF = 12
const COLUMNS = 9
const CAST_ON_ROWS = 2
const STITCH = { width: 18, height: 14 }
const WORK = { x: 160 - (COLUMNS * STITCH.width) / 2, y: 146 }
const COLORS: Record<StitchType, string> = { knit: '#43686a', purl: '#a2452f' }

export function drawKnitting(ctx: CanvasRenderingContext2D, game: KnittingGame) {
  const pen = createPixelPen(ctx)

  pen.rect(0, 0, 320, 200, '#c79c6e')
  for (let y = 0; y < 200; y += 25) pen.rect(0, y, 320, 1, '#a87850')

  drawBelt(pen, game)
  drawWork(pen, game)
  drawButton(pen, 'knit', 8, game.pressed === 'knit')
  drawButton(pen, 'purl', 164, game.pressed === 'purl')
}

function drawBelt(pen: PixelPen, game: KnittingGame) {
  pen.box(-2, 8, 324, 52, '#f6e7c4')
  const half = Math.round(SYMBOL_HALF + game.tolerance)
  pen.box(FRAME_X - half - 4, 5, 2 * half + 8, 58, INK)
  pen.box(FRAME_X - half - 3, 6, 2 * half + 6, 56, '#f0cf6a')
  pen.box(FRAME_X - half, 9, 2 * half, 50, '#fdf4dc')

  game.stitches.forEach(({ type }, index) => {
    const x = FRAME_X + game.getDistance(index)
    if (index < game.results.length || x > 350) return

    drawSymbol(pen, type, x, 34)
  })

  const last = game.results.at(-1)
  if (last === undefined || game.getDistance(game.results.length - 1) < -30) return
  pen.box(FRAME_X - half, 62, 2 * half, 6, last > 0.6 ? '#9ccc62' : last > 0 ? '#f0cf6a' : '#c8566a')
}

function drawSymbol(pen: PixelPen, type: StitchType, x: number, y: number) {
  const color = COLORS[type]
  if (type === 'purl') return pen.rect(x - 11, y - 3, 22, 6, color)

  pen.line({ x: x - 9, y: y - 10 }, { x, y: y + 10 }, 4, color)
  pen.line({ x: x + 9, y: y - 10 }, { x, y: y + 10 }, 4, color)
}

function drawWork(pen: PixelPen, { garment, stitches, results }: KnittingGame) {
  const rows = CAST_ON_ROWS + Math.ceil(stitches.length / COLUMNS)
  const current = CAST_ON_ROWS + Math.min(rows - CAST_ON_ROWS - 1, Math.floor(results.length / COLUMNS))
  const needleY = WORK.y - (current + 1) * STITCH.height

  pen.rect(0, 74, 320, 80, '#b98c62')
  for (let line = 0; line < rows; line++) {
    const hex = getColor(line % 2 && garment.accentColor ? garment.accentColor : garment.color).hex

    for (let column = 0; column < COLUMNS; column++) {
      const index = (line - CAST_ON_ROWS) * COLUMNS + column
      if (index >= results.length) break

      const x = WORK.x + column * STITCH.width
      const y = WORK.y - (line + 1) * STITCH.height
      pen.rect(x - 1, y - 1, STITCH.width + 2, STITCH.height + 2, INK)
      pen.rect(x, y, STITCH.width, STITCH.height, shade(hex, -0.16))
      if (index >= 0 && results[index] === 0) {
        pen.rect(x + 4, y + 3, 10, 8, INK)
        continue
      }
      drawLoop(pen, index < 0 ? 'knit' : stitches[index].type, x, y, hex)
    }
  }

  const { hex } = getColor(garment.threadColor)
  pen.line({ x: WORK.x - 40, y: needleY + 3 }, { x: WORK.x + COLUMNS * STITCH.width + 40, y: needleY - 3 }, 6, INK)
  pen.line({ x: WORK.x - 40, y: needleY + 3 }, { x: WORK.x + COLUMNS * STITCH.width + 40, y: needleY - 3 }, 4, '#e8c98f')
  pen.disc({ x: WORK.x - 42, y: needleY + 3 }, 6, INK)
  pen.disc({ x: WORK.x - 42, y: needleY + 3 }, 5, hex)
}

function drawLoop(pen: PixelPen, type: StitchType, x: number, y: number, hex: string) {
  const light = shade(hex, 0.25)
  if (type === 'purl') {
    pen.rect(x + 1, y + 2, STITCH.width - 2, 4, light)
    pen.rect(x + 1, y + 8, STITCH.width - 2, 4, hex)
    return
  }

  pen.line({ x: x + 4, y: y + 2 }, { x: x + 8, y: y + 11 }, 4, hex)
  pen.line({ x: x + 14, y: y + 2 }, { x: x + 10, y: y + 11 }, 4, light)
}

function drawButton(pen: PixelPen, type: StitchType, x: number, isPressed: boolean) {
  const top = isPressed ? 162 : 159

  pen.box(x, top, 148, 35, isPressed ? '#f0cf6a' : '#fdf4dc')
  if (!isPressed) pen.rect(x + 1, 190, 146, 3, '#dcbf8c')
  drawSymbol(pen, type, x + 74, top + 16)
}
