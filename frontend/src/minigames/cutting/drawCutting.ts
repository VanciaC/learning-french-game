import { getColor } from '../../shop/colors'
import type { Point } from '../MiniGame'
import { createPixelPen, INK, isLight, shade, type PixelPen } from '../pixels'
import type { CuttingGame } from './CuttingGame'

const CLOTH = { x: 26, y: 16, width: 268, height: 168 }

export function drawCutting(ctx: CanvasRenderingContext2D, game: CuttingGame) {
  const pen = createPixelPen(ctx)
  const { hex } = getColor(game.garment.color)

  drawMat(pen)
  drawCloth(pen, game.garment.fabric, hex)
  drawChalk(pen, game.outline, isLight(hex) ? '#43686a' : '#fffaf0')
  game.trail.forEach(({ x, y }) => pen.rect(x - 1, y - 1, 3, 3, INK))
  if (!game.isCutting) drawTarget(pen, game.outline[game.reached])
  drawScissors(pen, game)
}

function drawMat(pen: PixelPen) {
  pen.rect(0, 0, 320, 200, '#5f938f')
  for (let x = 8; x < 320; x += 16) pen.rect(x, 0, 1, 200, '#74a5a0')
  for (let y = 4; y < 200; y += 16) pen.rect(0, y, 320, 1, '#74a5a0')
}

function drawCloth(pen: PixelPen, fabric: string, hex: string) {
  const { x, y, width, height } = CLOTH
  const right = x + width - 1
  const bottom = y + height - 1
  const light = shade(hex, 0.22)
  const dark = shade(hex, -0.14)

  pen.rect(x + 3, y + 4, width, height, '#4b7976')
  pen.box(x, y, width, height, hex)

  if (fabric === 'cotton') {
    for (let row = y + 8; row < bottom - 2; row += 12) {
      for (let column = x + (row % 24 < 12 ? 8 : 16); column < right - 2; column += 16) pen.rect(column, row, 2, 2, light)
    }
  }
  if (fabric === 'linen') {
    for (let row = y + 3; row < bottom; row += 4) pen.rect(x + 1, row, width - 2, 1, dark)
    for (let column = x + 5; column < right; column += 6) pen.rect(column, y + 1, 1, height - 2, light)
  }
  if (fabric === 'merino') {
    for (let row = y + 3; row < bottom - 4; row += 6) {
      for (let column = x + 4; column < right - 6; column += 8) {
        pen.line({ x: column, y: row }, { x: column + 3, y: row + 3 }, 1, dark)
        pen.line({ x: column + 6, y: row }, { x: column + 3, y: row + 3 }, 1, light)
      }
    }
  }
  if (fabric === 'silk') {
    for (let start = x + 14; start < right - 40; start += 62) {
      for (let row = 1; row < height - 1; row++) {
        const wave = start + row * 0.16 + 5 * Math.sin(row / 17)
        pen.rect(wave, y + row, 9, 1, light)
        pen.rect(wave + 16, y + row, 4, 1, dark)
      }
    }
  }
}

function drawChalk(pen: PixelPen, outline: Point[], color: string) {
  outline.forEach(({ x, y }, index) => {
    if (index % 5 < 3) pen.rect(x - 1, y - 1, 2, 2, color)
  })
}

function drawTarget(pen: PixelPen, point: Point) {
  pen.disc(point, 8, INK)
  pen.disc(point, 7, '#f0cf6a')
}

function drawScissors(pen: PixelPen, { outline, reached, scissors, isCutting, trail }: CuttingGame) {
  const from = outline[reached]
  const to = outline[Math.min(outline.length - 1, reached + 6)]
  const angle = Math.atan2(to.y - from.y, to.x - from.x)
  const isOpen = !isCutting || Math.floor(trail.length / 6) % 2 === 0

  for (const side of [-1, 1]) {
    const blade = polar(scissors, 16, angle + side * (isOpen ? 0.45 : 0.18))
    const handle = polar(scissors, -14, angle + side * 0.55)

    pen.line(scissors, blade, 4, INK)
    pen.line(scissors, blade, 2, '#e4e9eb')
    pen.line(scissors, handle, 3, INK)
    pen.disc(handle, 6, INK)
    pen.disc(handle, 5, '#c8566a')
    pen.disc(handle, 2, INK)
  }
}

function polar(center: Point, length: number, angle: number): Point {
  return { x: center.x + length * Math.cos(angle), y: center.y + length * Math.sin(angle) }
}
