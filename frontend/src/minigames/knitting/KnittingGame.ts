import type { Garment } from '../../types/Sewing'
import { getDifficulty, ratePrecision } from '../difficulty'
import type { GameOptions, MiniGame, Point } from '../MiniGame'
import { countMissed, getScore, isBotched } from '../score'
import { getChart, type StitchType } from './chart'
import { drawKnitting } from './drawKnitting'
import { GESTURES, REST, type Move } from './gesture'

/** Le rayon des ronds à traverser, en pixels. */
const TOLERANCE = 8.2
/** Au-delà, deux ronds voisins se toucheraient. */
const MAX_TOLERANCE = 22
const FALL_OFF = 12
const SECONDS_PER_STITCH = 2.3
/** Le temps pour rattraper une maille qui file. */
const RESCUE_SECONDS = 1.6
/** Une maille rattrapée tient, mais elle se voit un peu. */
const RESCUED_QUALITY = 0.5
/** La maille qui file, à gauche, descend de y = 104 à y = 184. */
const RUN = { x: 60, from: 104, to: 184, radius: 18 }
/** On vérifie le chemin tous les 3 pixels, même quand la souris va vite. */
const STEP = 3

export class KnittingGame implements MiniGame {
  readonly garment: Garment
  readonly chart: StitchType[]
  /** La note de chaque maille déjà passée, de 0 à 1. */
  readonly results: number[] = []
  /** La pointe de l'aiguille droite. */
  tip: Point = REST
  /** Le geste en cours, de 0 (piquer) à 3 (lâcher la maille). */
  moveIndex = 0
  isHolding = false
  /** De 1 à 0 : ce qu'il reste du temps pour finir la maille. */
  patience = 1
  /** De 0 à 1 pendant qu'une maille tombée file vers le bas, ou null. */
  run: number | null = null

  readonly tolerance: number
  private readonly tempo: number
  /** Ce qu'on a fait de mieux pour le rond en cours, puis la somme des ronds déjà passés. */
  private best = 0
  private total = 0
  /** Une touche gardée appuyée se répète toute seule : on ne compte que la première fois. */
  private readonly heldKeys = new Set<string>()

  constructor(options: GameOptions) {
    const { garment } = options
    const { tempo, margin } = getDifficulty(options)

    this.garment = garment
    this.chart = getChart(garment.pattern)
    this.tempo = tempo
    this.tolerance = Math.min(MAX_TOLERANCE, TOLERANCE * margin)
  }

  get progress(): number {
    return this.results.length / this.chart.length
  }

  /** Chaque maille a son temps : on compte celles qui restent. */
  get secondsLeft(): number {
    if (this.score !== null) return 0

    const waiting = this.chart.length - this.results.length - 1

    return ((waiting + this.patience) * SECONDS_PER_STITCH) / this.tempo
  }

  get score(): number | null {
    if (this.results.length < this.chart.length) return null

    const total = this.results.reduce((sum, result) => sum + result, 0)

    return getScore(total / this.chart.length, this.hasBigMistake)
  }

  /** Une maille perdue coûte des points. Trop de mailles perdues, et le tricot est troué. */
  get hasBigMistake(): boolean {
    return isBotched(countMissed(this.results, this.chart.length), this.chart.length)
  }

  get moves(): Move[] {
    return GESTURES[this.chart[Math.min(this.chart.length - 1, this.results.length)]]
  }

  /** La place de la maille qui file. */
  get runPoint(): Point {
    return { x: RUN.x, y: RUN.from + (RUN.to - RUN.from) * (this.run ?? 0) }
  }

  update(seconds: number): void {
    if (this.score !== null) return

    if (this.run !== null) {
      this.run += (seconds * this.tempo) / RESCUE_SECONDS
      if (this.run >= 1) this.finishStitch(0)
      return
    }

    this.patience -= (seconds * this.tempo) / SECONDS_PER_STITCH
    if (this.patience <= 0) this.drop()
  }

  draw(ctx: CanvasRenderingContext2D): void {
    drawKnitting(ctx, this)
  }

  press(point: Point): void {
    if (this.score !== null) return

    if (this.run !== null) {
      if (getDistance(point, this.runPoint) <= RUN.radius) this.finishStitch(RESCUED_QUALITY)
      return
    }

    this.isHolding = true
    this.tip = point
    this.reach(point)
  }

  moveTo(point: Point): void {
    if (!this.isHolding) return

    const start = this.tip
    const steps = Math.ceil(getDistance(start, point) / STEP)
    for (let step = 1; step <= steps && this.isHolding; step++) {
      this.tip = {
        x: start.x + ((point.x - start.x) * step) / steps,
        y: start.y + ((point.y - start.y) * step) / steps,
      }
      this.reach(this.tip)
    }
  }

  /** Lâcher l'aiguille au milieu d'une maille la fait tomber. */
  release(): void {
    if (this.isHolding && this.moveIndex > 0) this.drop()
    this.isHolding = false
  }

  keyDown(key: string): void {
    if (this.score !== null || this.heldKeys.has(key)) return
    this.heldKeys.add(key)

    if (this.run !== null) {
      if (key === ' ') this.finishStitch(RESCUED_QUALITY)
      return
    }

    if (!key.startsWith('Arrow')) return
    const move = this.moves[this.moveIndex]
    this.tip = move.point
    this.pass(key === move.key ? 1 : 0)
  }

  keyUp(key: string): void {
    this.heldKeys.delete(key)
  }

  /** Dans le rond, le geste est parfait. À côté, on garde le meilleur passage quand la pointe s'éloigne. */
  private reach(point: Point): void {
    const distance = getDistance(point, this.moves[this.moveIndex].point)
    const quality = ratePrecision(distance, this.tolerance, FALL_OFF)

    this.best = Math.max(this.best, quality)
    if (quality === 1 || (quality === 0 && this.best > 0)) this.pass(this.best)
  }

  /** Un geste de fait. Au quatrième, la maille passe sur l'aiguille droite. */
  private pass(quality: number): void {
    this.total += quality
    this.best = 0
    this.moveIndex++
    if (this.moveIndex === this.moves.length) this.finishStitch(this.total / this.moves.length)
  }

  private drop(): void {
    this.run = 0
    this.isHolding = false
  }

  private finishStitch(quality: number): void {
    this.results.push(quality)
    this.run = null
    this.moveIndex = 0
    this.total = 0
    this.best = 0
    this.patience = 1
    if (!this.isHolding) this.tip = REST
  }
}

function getDistance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}
