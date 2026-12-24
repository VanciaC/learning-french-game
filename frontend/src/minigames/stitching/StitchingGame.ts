import type { Garment } from '../../types/Sewing'
import { getDifficulty, ratePrecision } from '../difficulty'
import type { GameOptions, MiniGame, Point } from '../MiniGame'
import { drawStitching } from './drawStitching'
import { getSeam, type Seam } from './seam'

/** En pixels, de chaque côté de la ligne. */
const TOLERANCE = 3
const PUSH_SPEED = 60
const STITCH_GAP = 7
const MIDDLE = 160

/** On dirige l'aiguille : aller à droite, c'est pousser le tissu vers la gauche. */
const DIRECTIONS: Record<string, number> = { ArrowLeft: 1, ArrowRight: -1 }

type Stitch = { at: number; x: number }

export class StitchingGame implements MiniGame {
  readonly garment: Garment
  readonly seam: Seam
  readonly stitches: Stitch[] = []
  /** Le chemin déjà cousu, et le décalage du tissu vers la droite, en pixels. */
  sewn = 0
  offset = 0

  /** La demi-largeur de la bande claire autour de la ligne. */
  readonly tolerance: number
  private readonly speed: number
  private direction = 0
  private precision = 0

  constructor(options: GameOptions) {
    const { garment } = options
    const { tempo, margin } = getDifficulty(options)

    this.garment = garment
    this.seam = getSeam(garment.pattern)
    this.speed = this.seam.speed * tempo
    this.tolerance = TOLERANCE * margin
  }

  get progress(): number {
    return this.sewn / this.seam.length
  }

  get secondsLeft(): number {
    return (this.seam.length - this.sewn) / this.speed
  }

  get score(): number | null {
    if (this.sewn < this.seam.length) return null

    return Math.round((this.precision / this.seam.length) * 100)
  }

  get isOnLine(): boolean {
    return this.distance <= this.tolerance
  }

  update(seconds: number): void {
    const step = Math.min(this.speed * seconds, this.seam.length - this.sewn)

    this.offset += this.direction * PUSH_SPEED * seconds
    this.sewn += step
    this.precision += step * ratePrecision(this.distance, this.tolerance)
    this.addStitch()
  }

  draw(ctx: CanvasRenderingContext2D): void {
    drawStitching(ctx, this)
  }

  press(point: Point): void {
    this.direction = point.x < MIDDLE ? 1 : -1
  }

  /** Glisser d'une moitié à l'autre change de sens, sans relâcher. */
  moveTo(point: Point): void {
    if (this.direction !== 0) this.press(point)
  }

  release(): void {
    this.direction = 0
  }

  keyDown(key: string): void {
    this.direction = DIRECTIONS[key] ?? this.direction
  }

  keyUp(key: string): void {
    if (DIRECTIONS[key] === this.direction) this.release()
  }

  /** L'écart entre l'aiguille, qui ne bouge pas, et la ligne, qui bouge avec le tissu. */
  private get distance(): number {
    return Math.abs(this.seam.getX(this.sewn) + this.offset)
  }

  private addStitch(): void {
    const last = this.stitches.at(-1)
    if (last && this.sewn - last.at < STITCH_GAP) return

    this.stitches.push({ at: this.sewn, x: -this.offset })
  }
}
