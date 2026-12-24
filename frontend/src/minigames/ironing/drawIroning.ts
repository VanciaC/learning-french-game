import { getColor } from '../../shop/colors'
import { drawCloth } from '../drawCloth'
import type { Point } from '../MiniGame'
import { createPixelPen, INK, shade, type PixelPen } from '../pixels'
import { hasBurnMark, type IroningGame } from './IroningGame'

const FOLD_X = 124
const FOLD_GAP = 74
const CLOTH = { y: 36, height: 126 }
const GAUGE = { x: 272, y: 16, width: 32, height: 160 }
const GREEN = '#8fb661'
const GOLD = '#f0cf6a'
const RED = '#c8566a'

export function drawIroning(ctx: CanvasRenderingContext2D, game: IroningGame) {
  const pen = createPixelPen(ctx)
  const { garment, folds, results, glide } = game
  const { hex } = getColor(garment.color)
  const getFoldX = (index: number) => FOLD_X + (index - results.length + glide) * FOLD_GAP
  const left = getFoldX(0) - 50

  pen.rect(0, 0, 320, 200, '#a9bc9c')
  pen.box(-4, 22, 330, 154, '#dfe5e2')
  for (let x = 6; x < 320; x += 14) {
    pen.rect(x, 27, 4, 1, '#b9c4bf')
    pen.rect(x, 171, 4, 1, '#b9c4bf')
  }
  pen.rect(left + 3, CLOTH.y + 4, folds.length * FOLD_GAP + 26, CLOTH.height, '#b9c4bf')
  drawCloth(ctx, garment.fabric, hex, { ...CLOTH, x: left, width: folds.length * FOLD_GAP + 26 })

  folds.forEach((_, index) => {
    const x = getFoldX(index)
    if (x < -40 || x > 360) return

    const result = results[index]
    if (!result || (result.quality < 0.5 && !result.isBurnt)) drawWrinkle(pen, hex, x, index)
    if (!result) return

    if (hasBurnMark(result)) drawBurn(pen, x)
    else if (result.isBurnt && result.quality < 0.5) drawScorch(pen, hex, x)
    else if (result.quality >= 0.5) drawShine(pen, x, result.quality === 1)
  })

  drawIron(pen, game)
  drawGauge(pen, game)
  drawCount(pen, game)
}

function drawWrinkle(pen: PixelPen, hex: string, x: number, index: number) {
  for (let y = CLOTH.y + 6; y < CLOTH.y + CLOTH.height - 6; y += 2) {
    for (const [shift, phase] of [[-14, 0], [0, 2], [13, 4]]) {
      const wave = x + shift + 5 * Math.sin(y / 9 + index + phase)
      pen.rect(wave, y, 3, 2, shade(hex, -0.34))
      pen.rect(wave + 3, y, 2, 2, shade(hex, 0.4))
    }
  }
}

function drawBurn(pen: PixelPen, x: number) {
  pen.disc({ x, y: 104 }, 19, '#7a5238')
  pen.disc({ x, y: 102 }, 14, '#4d3329')
  pen.disc({ x: x - 3, y: 99 }, 6, INK)
}

/** Le tissu a seulement roussi : une marque claire, sans trou. */
function drawScorch(pen: PixelPen, hex: string, x: number) {
  pen.disc({ x, y: 104 }, 15, shade(hex, -0.12))
  pen.disc({ x, y: 102 }, 9, shade(hex, -0.2))
}

function drawShine(pen: PixelPen, x: number, isPerfect: boolean) {
  const stars = isPerfect ? [{ x: x - 12, y: 62 }, { x: x + 10, y: 96 }, { x: x - 6, y: 134 }] : [{ x, y: 96 }]
  for (const star of stars) {
    pen.rect(star.x - 4, star.y, 9, 1, '#fffaf0')
    pen.rect(star.x, star.y - 4, 1, 9, '#fffaf0')
    pen.rect(star.x - 1, star.y - 1, 3, 3, '#fffaf0')
  }
}

/** Le fer glisse le long du pli pendant qu'il chauffe, et se lève quand on lâche. */
function drawIron(pen: PixelPen, { heat, isHeating, score }: IroningGame) {
  if (score !== null) return
  const center = isHeating ? { x: FOLD_X, y: 100 + 34 * Math.sin(heat / 9) } : { x: FOLD_X, y: 84 }

  if (isHeating) drawSteam(pen, center, heat)
  else pen.rect(center.x - 26, center.y + 26, 56, 4, 'rgb(58 42 46 / 0.28)')

  for (let row = 0; row < 22; row++) {
    const nose = Math.round(row * 1.1 + (row > 5 ? 6 : 0))
    pen.rect(center.x - 1 - nose, center.y - 12 + row, 30 + nose, 1, INK)
    if (row > 0) pen.rect(center.x - nose, center.y - 12 + row, 28 + nose, 1, row < 4 ? '#8db9b3' : '#6fa3a0')
  }
  pen.box(center.x - 34, center.y + 10, 64, 7, '#d8dde0')
  pen.box(center.x - 12, center.y - 26, 38, 9, RED)
  pen.rect(center.x - 10, center.y - 18, 6, 8, INK)
  pen.rect(center.x + 18, center.y - 18, 6, 8, INK)
}

function drawSteam(pen: PixelPen, { x, y }: Point, heat: number) {
  for (let puff = 0; puff < 6; puff++) {
    const rise = (heat * 0.9 + puff * 11) % 30
    pen.disc({ x: x - 34 + puff * 14, y: y + 14 - rise }, rise < 15 ? 4 : 3, '#f4f8f6')
  }
}

function drawGauge(pen: PixelPen, { heat, zone, results, glide }: IroningGame) {
  const { x, y, width, height } = GAUGE
  const getY = (value: number) => y + height - (Math.min(100, value) / 100) * height
  const isInZone = heat >= zone.from && heat <= zone.to
  const last = results.at(-1)

  pen.box(x - 1, y - 1, width + 2, height + 2, '#fdf4dc')
  if (glide > 0 && last) {
    const color = last.quality === 1 ? GREEN : last.quality > 0 ? GOLD : RED
    pen.rect(x, y, width, height, color)
    return
  }

  pen.rect(x, getY(zone.to), width, getY(zone.from) - getY(zone.to), GREEN)
  pen.rect(x + 9, getY(heat), width - 18, y + height - getY(heat), heat > zone.to ? '#a2452f' : '#d9a441')
  pen.rect(x - 5, getY(heat) - 2, width + 10, 5, INK)
  pen.rect(x - 4, getY(heat) - 1, width + 8, 3, isInZone ? GOLD : '#fffaf0')
}

function drawCount(pen: PixelPen, { folds, results }: IroningGame) {
  folds.forEach((_, index) => {
    const result = results[index]
    const color = !result ? '#f6e7c4' : result.quality === 1 ? '#9ccc62' : result.quality > 0 ? GOLD : RED

    pen.disc({ x: 14 + index * 15, y: 188 }, 5, INK)
    pen.disc({ x: 14 + index * 15, y: 188 }, 4, color)
  })
}
