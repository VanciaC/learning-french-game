import type { Garment } from '../../types/Sewing'
import { getDifficulty, ratePrecision } from '../difficulty'
import type { GameOptions, MiniGame } from '../MiniGame'
import { getScore } from '../score'
import { drawIroning } from './drawIroning'
import { getFolds, type Fold } from './folds'

/** La moitié de la zone verte, en degrés. */
const TOLERANCE = 3.6
/** Trop chaud, la note baisse plus vite que trop froid. */
const COLD_FALL_OFF = 12
const BURN_FALL_OFF = 10
const MAX_HEAT = 100
/** En dessous, c'est un appui par erreur : il ne compte pas. */
const MIN_HEAT = 8
const SECONDS_PER_FOLD = 3.5
const GLIDE_SECONDS = 0.6

const KEYS = [' ', 'Enter']

type Result = { quality: number; isBurnt: boolean }

/** Un peu trop chaud, le tissu roussit et perd des points. Bien trop chaud, il brûle pour de bon. */
export function hasBurnMark({ quality, isBurnt }: Result): boolean {
  return isBurnt && quality === 0
}

export class IroningGame implements MiniGame {
  readonly garment: Garment
  readonly folds: Fold[]
  /** Un résultat par pli déjà repassé. */
  readonly results: Result[] = []
  heat = 0
  isHeating = false
  /** De 1 à 0 pendant que le tissu glisse vers le pli suivant. */
  glide = 0

  private readonly tolerance: number
  private readonly tempo: number
  private readonly duration: number
  private elapsed = 0
  private isHeld = false

  constructor(options: GameOptions) {
    const { garment } = options
    const { tempo, margin } = getDifficulty(options)

    this.garment = garment
    this.folds = getFolds(garment.pattern)
    this.tempo = tempo
    this.duration = (this.folds.length * SECONDS_PER_FOLD) / this.tempo
    this.tolerance = TOLERANCE * margin
  }

  get progress(): number {
    return this.results.length / this.folds.length
  }

  get secondsLeft(): number {
    return Math.max(0, this.duration - this.elapsed)
  }

  get score(): number | null {
    if (this.results.length < this.folds.length && this.secondsLeft > 0) return null

    const total = this.results.reduce((sum, { quality }) => sum + quality, 0)

    return getScore(total / this.folds.length, this.hasBigMistake)
  }

  get hasBigMistake(): boolean {
    return this.results.some(hasBurnMark)
  }

  get foldIndex(): number {
    return Math.min(this.folds.length - 1, this.results.length)
  }

  /** La zone verte : lâcher dedans donne tous les points. */
  get zone(): { from: number; to: number } {
    const { target } = this.folds[this.foldIndex]

    return { from: target - this.tolerance, to: target + this.tolerance }
  }

  update(seconds: number): void {
    this.elapsed += seconds
    this.glide = Math.max(0, this.glide - seconds / GLIDE_SECONDS)
    if (!this.isHeating) return

    this.heat = Math.min(MAX_HEAT, this.heat + this.folds[this.foldIndex].speed * this.tempo * seconds)
    if (this.heat === MAX_HEAT) this.lift()
  }

  draw(ctx: CanvasRenderingContext2D): void {
    drawIroning(ctx, this)
  }

  press(): void {
    if (this.isHeld) return
    this.isHeld = true

    if (this.glide === 0 && this.score === null) this.isHeating = true
  }

  release(): void {
    this.isHeld = false
    if (this.isHeating) this.lift()
  }

  keyDown(key: string): void {
    if (KEYS.includes(key)) this.press()
  }

  keyUp(key: string): void {
    if (KEYS.includes(key)) this.release()
  }

  /** Lève le fer, note le pli, puis passe au suivant. */
  private lift(): void {
    const { heat } = this
    const { target } = this.folds[this.foldIndex]

    this.isHeating = false
    this.heat = 0
    if (heat < MIN_HEAT) return

    const isBurnt = heat > this.zone.to
    const fallOff = isBurnt ? BURN_FALL_OFF : COLD_FALL_OFF
    /** Le fer au maximum brûle toujours, même avec une très grande zone verte. */
    const quality = heat === MAX_HEAT ? 0 : ratePrecision(Math.abs(heat - target), this.tolerance, fallOff)
    this.results.push({ quality, isBurnt })
    this.glide = 1
  }
}
