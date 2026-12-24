import { getColor } from '../../shop/colors'
import { drawCloth } from '../drawCloth'
import { createPixelPen, getBandColor, INK, type PixelPen } from '../pixels'
import type { StitchingGame } from './StitchingGame'

const NEEDLE = { x: 160, y: 104 }
const CLOTH_WIDTH = 190

export function drawStitching(ctx: CanvasRenderingContext2D, game: StitchingGame) {
  const pen = createPixelPen(ctx)
  const { garment, offset, sewn } = game
  const { hex } = getColor(garment.color)
  const center = NEEDLE.x + offset

  drawTable(pen)
  const area = { x: center - CLOTH_WIDTH / 2, y: -4, width: CLOTH_WIDTH, height: 208 }
  pen.rect(area.x + 4, 0, CLOTH_WIDTH, 200, '#a87850')
  drawCloth(ctx, garment.fabric, hex, area, sewn)
  drawSeam(pen, game, center, getBandColor(hex))
  drawStitches(pen, game, center)
  drawMachine(pen, game)
}

function drawTable(pen: PixelPen) {
  pen.rect(0, 0, 320, 200, '#c79c6e')
  for (let y = 0; y < 200; y += 25) {
    pen.rect(0, y, 320, 1, '#a87850')
    for (let x = ((y * 7) % 90) - 40; x < 320; x += 90) pen.rect(x, y + 10, 38, 1, '#b98c62')
  }
}

function drawSeam(pen: PixelPen, { seam, sewn, tolerance }: StitchingGame, center: number, band: string) {
  for (let y = 0; y < 200; y++) {
    const at = sewn + NEEDLE.y - y
    if (at < 0 || at > seam.length) continue

    const x = center + seam.getX(at)
    pen.rect(x - tolerance, y, 2 * tolerance, 1, band)
    if (Math.floor(at / 6) % 2 === 1) pen.rect(x - 1, y, 2, 1, '#43686a')
  }
}

function drawStitches(pen: PixelPen, { garment, sewn, stitches }: StitchingGame, center: number) {
  const { hex } = getColor(garment.threadColor)

  for (const { at, x } of stitches) {
    const y = NEEDLE.y + sewn - at
    if (y > 200) continue

    pen.rect(center + x - 2, y - 1, 5, 7, INK)
    pen.rect(center + x - 1, y, 3, 5, hex)
  }
}

function drawMachine(pen: PixelPen, game: StitchingGame) {
  const { x, y } = NEEDLE
  const { hex } = getColor(game.garment.threadColor)
  const isDown = game.score === null && Math.floor(game.sewn / 3) % 2 === 1
  const tip = isDown ? y : y - 8

  pen.box(x - 13, y - 5, 8, 24, '#d8dde0')
  pen.box(x + 6, y - 5, 8, 24, '#d8dde0')
  pen.rect(x - 13, y - 9, 27, 5, INK)

  pen.box(52, -2, 216, 40, '#43686a')
  pen.rect(53, 4, 214, 3, '#6fa3a0')
  pen.rect(53, 33, 214, 4, '#345456')
  pen.box(x - 20, 32, 41, 26, '#43686a')
  pen.rect(x - 19, 34, 39, 3, '#6fa3a0')

  pen.rect(x - 1, 58, 4, tip - 58, INK)
  pen.rect(x, 58, 2, tip - 59, '#eef1f2')

  pen.disc({ x: 244, y: 19 }, 11, INK)
  pen.disc({ x: 244, y: 19 }, 10, hex)
  pen.disc({ x: 244, y: 19 }, 3, INK)

  pen.disc({ x: 76, y: 20 }, 8, INK)
  pen.disc({ x: 76, y: 20 }, 6, game.isOnLine ? '#9ccc62' : '#c8566a')
}
