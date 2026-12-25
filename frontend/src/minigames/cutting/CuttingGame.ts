import type { GameOptions, MiniGame, Point } from '../MiniGame'
import { getScore, isBotched } from '../score'
import { drawCutting } from './drawCutting'
import { getOutline, POINT_GAP } from './outlines'
import { getDifficulty, ratePrecision } from '../difficulty'

/** En pixels, de chaque côté du trait, puis au bord de la bande : de quoi se rattraper. */
const TOLERANCE = 1.5
const FALL_OFF = 5
/** Le chemin à couper par seconde, compté en points du contour. */
const PACE = 27
const EXTRA_SECONDS = 3
/** Ce qu'on peut couper d'une traite loin du trait, en pixels, avant de faire un trou. */
const MAX_STRAY = 44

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

  /** La demi-largeur de la bande claire autour du trait. */
  readonly tolerance: number
  private readonly duration: number
  private readonly pressedKeys = new Set<string>()
  private elapsed = 0
  private precision = 0
  /** Ce qui a été coupé loin du trait, compté en points du contour. */
  private wasted = 0
  /** L'écart en cours, en pixels : il repart de zéro dès qu'on revient près du trait. */
  private stray = 0
  private hasHole = false

  constructor(options: GameOptions) {
    const { garment } = options
    const { tempo, margin } = getDifficulty(options)

    this.garment = garment
    this.outline = getOutline(garment.pattern)
    this.scissors = this.outline[0]
    this.tolerance = TOLERANCE * margin
    this.duration = this.outline.length / (PACE * tempo) + EXTRA_SECONDS
  }

  get progress(): number {
    return this.reached / this.lastIndex
  }

  get secondsLeft(): number {
    return Math.max(0, this.duration - this.elapsed)
  }

  get score(): number | null {
    if (this.reached < this.lastIndex && this.secondsLeft > 0) return null

    return getScore(Math.max(0, this.precision - this.wasted) / this.lastIndex, this.hasBigMistake)
  }

  /** Un grand trou, ou trop de tissu gâché ou jamais coupé. */
  get hasBigMistake(): boolean {
    return this.hasHole || isBotched(this.wasted + this.lastIndex - this.reached, this.lastIndex)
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
    const quality = ratePrecision(distance, this.tolerance, FALL_OFF)
    if (quality === 0) this.wasted += length / POINT_GAP
    this.stray = quality === 0 ? this.stray + length : 0
    if (this.stray > MAX_STRAY) this.hasHole = true
    if (distance > MAX_DISTANCE) return

    this.precision += (closest - this.reached) * quality
    this.reached = closest
  }
}
