import type { Garment } from '../../types/Sewing'
import { getFabricTempo, getFabricTolerance, ratePrecision } from '../difficulty'
import type { GameOptions, MiniGame } from '../MiniGame'
import { getButtonRow, type Button } from './buttonRow'
import { drawButtons } from './drawButtons'

const TOOL_TEMPO = 0.8
const TOOL_BONUS = 1.4
/** En pixels : le trou jaune en fait 6 de rayon. */
const TOLERANCE = 2.5
const FALL_OFF = 5
const SECONDS_PER_HOLE = 2
const SLIDE_SECONDS = 0.5
/** L'aiguille va et vient de -80 à 80 autour du milieu de l'image. */
const SWING = 80

const KEYS = [' ', 'Enter']

type Stitch = { x: number; quality: number }

export class ButtonsGame implements MiniGame {
  readonly garment: Garment
  readonly buttons: Button[]
  /** Un point par trou déjà piqué, tous boutons confondus. */
  readonly stitches: Stitch[] = []
  /** De 1 à 0 pendant que le tissu glisse vers le bouton suivant. */
  slide = 0

  private readonly tolerance: number
  private readonly tempo: number
  private readonly duration: number
  private readonly holeCount: number
  private elapsed = 0
  private travelled = 0
  private isHeld = false

  constructor({ garment, hasTool }: GameOptions) {
    this.garment = garment
    this.buttons = getButtonRow(garment.pattern)
    this.holeCount = this.buttons.length * this.buttons[0].holes.length
    this.tempo = getFabricTempo(garment.fabric) * (hasTool ? TOOL_TEMPO : 1)
    this.duration = (this.holeCount * SECONDS_PER_HOLE) / this.tempo
    this.tolerance = TOLERANCE * getFabricTolerance(garment.fabric) * (hasTool ? TOOL_BONUS : 1)
  }

  get progress(): number {
    return this.stitches.length / this.holeCount
  }

  get secondsLeft(): number {
    return Math.max(0, this.duration - this.elapsed)
  }

  get score(): number | null {
    if (this.stitches.length < this.holeCount && this.secondsLeft > 0) return null

    const total = this.stitches.reduce((sum, { quality }) => sum + quality, 0)

    return Math.round((total / this.holeCount) * 100)
  }

  get buttonIndex(): number {
    return Math.min(this.buttons.length - 1, Math.floor(this.stitches.length / this.buttons[0].holes.length))
  }

  get holeIndex(): number {
    return this.stitches.length % this.buttons[0].holes.length
  }

  /** La place de l'aiguille : elle avance jusqu'au bord, puis revient. */
  get needleX(): number {
    const position = this.travelled % (4 * SWING)

    return position < 2 * SWING ? position - SWING : 3 * SWING - position
  }

  update(seconds: number): void {
    this.elapsed += seconds
    this.slide = Math.max(0, this.slide - seconds / SLIDE_SECONDS)
    this.travelled += this.button.speed * this.tempo * seconds
  }

  draw(ctx: CanvasRenderingContext2D): void {
    drawButtons(ctx, this)
  }

  press(): void {
    if (this.isHeld || this.slide > 0 || this.score !== null) return
    this.isHeld = true

    const { x, holes } = this.button
    const distance = Math.abs(this.needleX - x - holes[this.holeIndex].x)
    this.stitches.push({ x: this.needleX - x, quality: ratePrecision(distance, this.tolerance, FALL_OFF) })

    if (this.holeIndex === 0 && this.score === null) this.slide = 1
  }

  release(): void {
    this.isHeld = false
  }

  keyDown(key: string): void {
    if (KEYS.includes(key)) this.press()
  }

  keyUp(key: string): void {
    if (KEYS.includes(key)) this.release()
  }

  private get button(): Button {
    return this.buttons[this.buttonIndex]
  }
}
