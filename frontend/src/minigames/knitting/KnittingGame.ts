import type { Garment } from '../../types/Sewing'
import { getFabricTempo, getFabricTolerance, ratePrecision } from '../difficulty'
import type { GameOptions, MiniGame, Point } from '../MiniGame'
import { drawKnitting } from './drawKnitting'
import { getRow, SMALLEST_GAP, type Stitch, type StitchType } from './rows'

const TOOL_TEMPO = 0.8
const TOOL_BONUS = 1.6
const FALL_OFF = 12
const REACH = SMALLEST_GAP / 2
const MIDDLE = 160

const KEYS: Record<string, StitchType> = { ArrowLeft: 'knit', ArrowRight: 'purl' }

export class KnittingGame implements MiniGame {
  readonly garment: Garment
  readonly stitches: Stitch[]
  /** La précision de chaque maille déjà passée, de 0 à 1. */
  readonly results: number[] = []
  /** Le chemin parcouru par le rang, en pixels. */
  travelled = 0
  pressed: StitchType | null = null

  private readonly tolerance: number
  private readonly speed: number

  constructor({ garment, hasTool }: GameOptions) {
    this.garment = garment
    const { stitches, speed } = getRow(garment.pattern)
    this.stitches = stitches
    this.speed = speed * getFabricTempo(garment.fabric) * (hasTool ? TOOL_TEMPO : 1)
    this.tolerance = 3 * getFabricTolerance(garment.fabric) * (hasTool ? TOOL_BONUS : 1)
  }

  get progress(): number {
    return this.results.length / this.stitches.length
  }

  get secondsLeft(): number {
    return Math.max(0, (this.length - this.travelled) / this.speed)
  }

  get score(): number | null {
    if (this.results.length < this.stitches.length) return null

    const total = this.results.reduce((sum, result) => sum + result, 0)

    return Math.round((total / this.stitches.length) * 100)
  }

  update(seconds: number): void {
    this.travelled += this.speed * seconds
    if (this.score === null && this.getDistance(this.results.length) < -REACH) this.results.push(0)
  }

  draw(ctx: CanvasRenderingContext2D): void {
    drawKnitting(ctx, this)
  }

  press(point: Point): void {
    this.knit(point.x < MIDDLE ? 'knit' : 'purl')
  }

  moveTo(): void {}

  release(): void {
    this.pressed = null
  }

  keyDown(key: string): void {
    const type = KEYS[key]
    if (type && this.pressed !== type) this.knit(type)
  }

  keyUp(key: string): void {
    if (KEYS[key] === this.pressed) this.release()
  }

  /** Ce qu'il reste à parcourir avant que la maille soit dans le cadre. */
  getDistance(index: number): number {
    return this.stitches[index].at - this.travelled
  }

  private get length(): number {
    return this.stitches[this.stitches.length - 1].at + REACH
  }

  private knit(type: StitchType): void {
    this.pressed = type

    if (this.score !== null) return

    const index = this.results.length
    const distance = Math.abs(this.getDistance(index))
    if (distance > REACH) return

    const isRight = this.stitches[index].type === type
    this.results.push(isRight ? ratePrecision(distance, this.tolerance, FALL_OFF) : 0)
  }
}
