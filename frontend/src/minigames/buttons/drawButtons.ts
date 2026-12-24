import { getColor } from '../../shop/colors'
import { drawCloth } from '../drawCloth'
import type { Point } from '../MiniGame'
import { createPixelPen, INK, shade, type PixelPen } from '../pixels'
import type { ButtonsGame } from './ButtonsGame'

const CENTER = { x: 160, y: 122 }
const BUTTON_GAP = 230
const RADIUS = 30

export function drawButtons(ctx: CanvasRenderingContext2D, game: ButtonsGame) {
  const pen = createPixelPen(ctx)
  const { garment, buttonIndex, slide } = game
  const { hex } = getColor(garment.color)

  pen.rect(0, 0, 320, 200, '#c79c6e')
  for (let y = 0; y < 200; y += 25) pen.rect(0, y, 320, 1, '#a87850')
  drawCloth(ctx, garment.fabric, hex, { x: -4, y: 62, width: 328, height: 120 })
  drawHems(pen, hex, slide * BUTTON_GAP)

  game.buttons.forEach((button, index) => {
    const x = CENTER.x + button.x + (index - buttonIndex + slide) * BUTTON_GAP
    if (x < -60 || x > 380) return

    drawButton(pen, game, index, { x, y: CENTER.y })
  })

  drawNeedle(pen, game)
  drawCount(pen, game)
}

function drawHems(pen: PixelPen, hex: string, shift: number) {
  for (const y of [72, 170]) {
    pen.rect(0, y, 320, 2, shade(hex, -0.3))
    for (let x = -14 + (shift % 12); x < 320; x += 12) pen.rect(x, y + (y < 100 ? 5 : -5), 7, 2, shade(hex, 0.35))
  }
}

function drawButton(pen: PixelPen, game: ButtonsGame, index: number, center: Point) {
  const { garment, buttons, stitches, buttonIndex, holeIndex, slide } = game
  const { holes } = buttons[index]
  const color = getColor(garment.buttonColor ?? 'mustard').hex
  const thread = getColor(garment.threadColor).hex
  const place = ({ x, y }: Point): Point => ({ x: center.x + x, y: center.y + y })

  pen.disc({ x: center.x + 2, y: center.y + 4 }, RADIUS + 1, shade(getColor(garment.color).hex, -0.35))
  pen.disc(center, RADIUS + 1, INK)
  pen.disc(center, RADIUS, color)
  pen.disc(center, RADIUS - 4, shade(color, -0.18))
  pen.disc(center, RADIUS - 6, shade(color, 0.12))

  const isCurrent = index === buttonIndex && slide === 0 && game.score === null
  holes.forEach((hole, holePosition) => {
    if (isCurrent && holePosition === holeIndex) {
      const radius = Math.round(game.tolerance) + 3
      pen.disc(place(hole), radius + 1, INK)
      pen.disc(place(hole), radius, '#f0cf6a')
    }
    pen.disc(place(hole), 3, INK)
  })

  const done = stitches.slice(index * holes.length, (index + 1) * holes.length)
  done.forEach(({ x }, position) => {
    const end = place({ x, y: holes[position].y })
    if (position % 2 === 1) {
      const start = place({ x: done[position - 1].x, y: holes[position - 1].y })
      pen.line(start, end, 6, INK)
      pen.line(start, end, 4, thread)
    }
    pen.disc(end, 3, INK)
    pen.disc(end, 2, thread)
  })
}

function drawNeedle(pen: PixelPen, game: ButtonsGame) {
  const x = CENTER.x + game.needleX
  const last = game.stitches.at(-1)

  pen.box(CENTER.x - 92, 14, 184, 8, '#80563c')
  pen.box(x - 9, 8, 19, 20, '#43686a')
  pen.rect(x - 8, 10, 17, 3, '#6fa3a0')
  if (last) pen.box(x - 5, 16, 11, 7, last.quality > 0.6 ? '#9ccc62' : last.quality > 0 ? '#f0cf6a' : '#c8566a')

  pen.rect(x - 1, 28, 4, 58, INK)
  pen.rect(x, 28, 2, 57, '#eef1f2')
  for (let y = 90; y < 164; y += 6) pen.rect(x, y, 2, 3, INK)
}

function drawCount(pen: PixelPen, { buttons, buttonIndex, score }: ButtonsGame) {
  buttons.forEach((_, index) => {
    const center = { x: 304 - (buttons.length - 1 - index) * 15, y: 191 }
    const isDone = index < buttonIndex || score !== null

    pen.disc(center, 5, INK)
    pen.disc(center, 4, isDone ? '#9ccc62' : '#f6e7c4')
  })
}
