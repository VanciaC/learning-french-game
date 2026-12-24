import { getColor } from '../../shop/colors'
import { drawCloth } from '../drawCloth'
import type { Point } from '../MiniGame'
import { createPixelPen, getBandColor, INK, type PixelPen } from '../pixels'
import type { CuttingGame } from './CuttingGame'

const CLOTH = { x: 26, y: 16, width: 268, height: 168 }

export function drawCutting(ctx: CanvasRenderingContext2D, game: CuttingGame) {
  const pen = createPixelPen(ctx)
  const { hex } = getColor(game.garment.color)

  drawMat(pen)
  pen.rect(CLOTH.x + 3, CLOTH.y + 4, CLOTH.width, CLOTH.height, '#4b7976')
  drawCloth(ctx, game.garment.fabric, hex, CLOTH)
  drawBand(pen, game, getBandColor(hex))
  drawChalk(pen, game.outline, '#43686a')
  game.trail.forEach(({ x, y }) => pen.rect(x - 1, y - 1, 3, 3, INK))
  if (!game.isCutting) drawTarget(pen, game.outline[game.reached])
  drawScissors(pen, game)
}

function drawMat(pen: PixelPen) {
  pen.rect(0, 0, 320, 200, '#5f938f')
  for (let x = 8; x < 320; x += 16) pen.rect(x, 0, 1, 200, '#74a5a0')
  for (let y = 4; y < 200; y += 16) pen.rect(0, y, 320, 1, '#74a5a0')
}

/** La bande où tous les points sont gagnés : plus large avec les ciseaux de tailleur. */
function drawBand(pen: PixelPen, { outline, tolerance }: CuttingGame, color: string) {
  const width = Math.round(2 * tolerance) + 1
  outline.forEach(({ x, y }) => pen.rect(x - width / 2, y - width / 2, width, width, color))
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
