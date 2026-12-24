import type { Point } from './MiniGame'

export const INK = '#3a2a2e'

/** Éclaircit (amount > 0) ou assombrit (amount < 0) une couleur, de -1 à 1. */
export function shade(hex: string, amount: number): string {
  const target = amount > 0 ? 255 : 0
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16)

    return Math.round(value + (target - value) * Math.abs(amount))
  })

  return `rgb(${channels.join(' ')})`
}

export function isLight(hex: string): boolean {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))

  return red * 0.299 + green * 0.587 + blue * 0.114 > 165
}

/** La couleur d'une bande à suivre, pour qu'elle se voie sur tous les tissus. */
export function getBandColor(cloth: string): string {
  return isLight(cloth) ? '#8cc4be' : '#f7dc93'
}

/** De quoi dessiner en gros pixels, sans les bords flous du canvas. */
export function createPixelPen(ctx: CanvasRenderingContext2D) {
  function rect(x: number, y: number, width: number, height: number, color: string) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height))
  }

  function box(x: number, y: number, width: number, height: number, color: string) {
    rect(x, y, width, height, INK)
    rect(x + 1, y + 1, width - 2, height - 2, color)
  }

  function disc({ x, y }: Point, radius: number, color: string) {
    for (let row = -radius; row <= radius; row++) {
      const half = Math.floor(Math.sqrt(radius * radius + radius * 0.6 - row * row))
      rect(x - half, y + row, half * 2 + 1, 1, color)
    }
  }

  function line(from: Point, to: Point, width: number, color: string) {
    const count = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y)))
    for (let step = 0; step <= count; step++) {
      const x = from.x + ((to.x - from.x) * step) / count
      const y = from.y + ((to.y - from.y) * step) / count
      rect(x - width / 2, y - width / 2, width, width, color)
    }
  }

  return { rect, box, disc, line }
}

export type PixelPen = ReturnType<typeof createPixelPen>
