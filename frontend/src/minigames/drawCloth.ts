import { createPixelPen, shade } from './pixels'

type Area = { x: number; y: number; width: number; height: number }

/** Dessine un coupon et le motif de son tissu. scroll fait défiler le motif vers le bas. */
export function drawCloth(ctx: CanvasRenderingContext2D, fabric: string, hex: string, area: Area, scroll = 0) {
  const pen = createPixelPen(ctx)
  const { x, y, width, height } = area
  const right = x + width
  const bottom = y + height
  const light = shade(hex, 0.22)
  const dark = shade(hex, -0.14)

  pen.box(x, y, width, height, hex)

  ctx.save()
  ctx.beginPath()
  ctx.rect(Math.round(x) + 1, Math.round(y) + 1, width - 2, height - 2)
  ctx.clip()

  if (fabric === 'cotton') {
    const top = y + 8 - 24 + (scroll % 24)
    for (let row = 0; top + row * 12 < bottom; row++) {
      for (let column = x + (row % 2 ? 16 : 8); column < right; column += 16) pen.rect(column, top + row * 12, 2, 2, light)
    }
  }
  if (fabric === 'linen') {
    for (let row = y - 1 + (scroll % 4); row < bottom; row += 4) pen.rect(x, row, width, 1, dark)
    for (let column = x + 5; column < right; column += 6) pen.rect(column, y, 1, height, light)
  }
  if (fabric === 'merino') {
    for (let row = y - 3 + (scroll % 6); row < bottom; row += 6) {
      for (let column = x + 4; column < right; column += 8) {
        pen.line({ x: column, y: row }, { x: column + 3, y: row + 3 }, 1, dark)
        pen.line({ x: column + 6, y: row }, { x: column + 3, y: row + 3 }, 1, light)
      }
    }
  }
  if (fabric === 'silk') {
    for (let row = 0; row < height; row++) {
      const position = row - scroll
      const wave = ((((position * 0.16) % 62) + 62) % 62) + 5 * Math.sin(position / 17)
      for (let start = x + 14 - 62; start < right; start += 62) {
        pen.rect(start + wave, y + row, 9, 1, light)
        pen.rect(start + wave + 16, y + row, 4, 1, dark)
      }
    }
  }

  ctx.restore()
}
