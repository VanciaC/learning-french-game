import type { GameOptions, MiniGame, Point } from '../MiniGame'
import { drawCutting } from './drawCutting'
import { getOutline, POINT_GAP } from './outlines'

const FABRIC_TOLERANCE: Record<string, number> = { cotton: 1.2, linen: 1, merino: 1, silk: 0.75 }
const TOOL_BONUS = 1.6

const GRAB_DISTANCE = 24
const MAX_DISTANCE = 26
const LOOK_AHEAD = 9
const KEYBOARD_SPEED = 60

const ARROWS: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
}

export function getDistance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export class CuttingGame implements MiniGame {
  readonly garment: GameOptions['garment']
  readonly outline: Point[]
  readonly trail: Point[] = []
  scissors: Point
  isCutting = false
  reached = 0

  private readonly tolerance: number
  private readonly duration: number
  private readonly pressedKeys = new Set<string>()
  private elapsed = 0
  private precision = 0
  /** Ce qui a été coupé loin du trait, compté en points du contour. */
  private wasted = 0

  constructor({ garment, hasTool }: GameOptions) {
    this.garment = garment
    this.outline = getOutline(garment.pattern)
    this.scissors = this.outline[0]
    this.tolerance = 1.6 * (FABRIC_TOLERANCE[garment.fabric] ?? 1) * (hasTool ? TOOL_BONUS : 1)
    this.duration = this.outline.length / (hasTool ? 15 : 20) + 5
  }

  get progress(): number {
    return this.reached / this.lastIndex
  }

  get secondsLeft(): number {
    return Math.max(0, this.duration - this.elapsed)
  }

  get score(): number | null {
    if (this.reached < this.lastIndex && this.secondsLeft > 0) return null

    return Math.round((Math.max(0, this.precision - this.wasted) / this.lastIndex) * 100)
  }

  update(seconds: number): void {
    this.elapsed += seconds
    this.moveWithKeyboard(seconds)
  }

  draw(ctx: CanvasRenderingContext2D): void {
    drawCutting(ctx, this)
  }

  press(point: Point): void {
    if (getDistance(point, this.outline[this.reached]) > GRAB_DISTANCE) return

    this.isCutting = true
    this.scissors = point
  }

  moveTo(point: Point): void {
    if (!this.isCutting) return

    const start = this.scissors
    const length = getDistance(start, point)
    const steps = Math.ceil(length / 2)

    for (let step = 1; step <= steps; step++) {
      const position = {
        x: start.x + ((point.x - start.x) * step) / steps,
        y: start.y + ((point.y - start.y) * step) / steps,
      }
      this.cutAt(position, length / steps)
    }

    this.scissors = point
  }

  release(): void {
    this.isCutting = false
  }

  keyDown(key: string): void {
    if (!(key in ARROWS)) return

    this.pressedKeys.add(key)
    this.isCutting = true
  }

  keyUp(key: string): void {
    this.pressedKeys.delete(key)
    if (key in ARROWS && this.pressedKeys.size === 0) this.release()
  }

  /** Un peu avant le bout, pour ne pas chercher le dernier pixel. */
  private get lastIndex(): number {
    return this.outline.length - 4
  }

  private moveWithKeyboard(seconds: number): void {
    if (this.pressedKeys.size === 0) return

    const target = { ...this.scissors }
    for (const key of this.pressedKeys) {
      target.x += ARROWS[key].x * KEYBOARD_SPEED * seconds
      target.y += ARROWS[key].y * KEYBOARD_SPEED * seconds
    }
    this.moveTo(target)
  }

  /** Avance sur le trait jusqu'au point le plus proche, et note la précision ou l'écart. */
  private cutAt(point: Point, length: number): void {
    this.trail.push(point)

    let closest = this.reached
    const last = Math.min(this.lastIndex, this.reached + LOOK_AHEAD)
    for (let index = this.reached; index <= last; index++) {
      if (getDistance(point, this.outline[index]) < getDistance(point, this.outline[closest])) closest = index
    }

    const distance = getDistance(point, this.outline[closest])
    const quality = Math.min(1, Math.max(0, 1 - (distance - this.tolerance) / 8))
    if (quality === 0) this.wasted += length / POINT_GAP
    if (distance > MAX_DISTANCE) return

    this.precision += (closest - this.reached) * quality
    this.reached = closest
  }
}
