import type { Garment } from '../../types/Sewing'
import { getDifficulty } from '../difficulty'
import type { GameOptions, MiniGame, Point } from '../MiniGame'
import { getScore, isBotched } from '../score'
import { drawEmbroidery } from './drawEmbroidery'
import { getCellAt } from './grid'
import { COLUMNS, getMotif, type Motif } from './motifs'

/** Le tambour aide surtout à mémoriser le motif. */
const HOOP_LOOK_BONUS = 1.3
const SECONDS_PER_CROSS = 0.72
const EXTRA_SECONDS = 3.5

const ARROWS: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
}
const KEYS = [' ', 'Enter']

export class EmbroideryGame implements MiniGame {
  readonly garment: Garment
  readonly motif: Motif
  /** Les cases brodées par la joueuse. */
  readonly crosses = new Set<number>()
  readonly lookSeconds: number
  /** La case choisie au clavier, ou null si on joue à la souris. */
  cursor: Point | null = null

  private readonly duration: number
  private elapsed = 0
  private isHeld = false

  constructor(options: GameOptions) {
    const { garment, hasTool } = options
    const { tempo } = getDifficulty(options)

    this.garment = garment
    this.motif = getMotif(garment.pattern)
    this.lookSeconds = (this.motif.lookSeconds / tempo) * (hasTool ? HOOP_LOOK_BONUS : 1)
    this.duration = this.lookSeconds + (this.motif.cells.size * SECONDS_PER_CROSS + EXTRA_SECONDS) / tempo
  }

  get progress(): number {
    return this.crosses.size / this.motif.cells.size
  }

  get secondsLeft(): number {
    return Math.max(0, this.duration - this.elapsed)
  }

  get score(): number | null {
    const { cells } = this.motif
    if (this.crosses.size < cells.size && this.secondsLeft > 0) return null

    const right = this.crosses.size - this.wrongCount

    return getScore(Math.max(0, right - this.wrongCount) / cells.size, this.hasBigMistake)
  }

  /** Quelques croix à côté coûtent des points. Trop, et on ne reconnaît plus le motif. */
  get hasBigMistake(): boolean {
    const { size } = this.motif.cells
    const right = this.crosses.size - this.wrongCount

    return isBotched(size - right, size)
  }

  /** Ce qu'il reste du temps pour mémoriser, de 1 à 0. */
  get look(): number {
    return Math.max(0, 1 - this.elapsed / this.lookSeconds)
  }

  update(seconds: number): void {
    this.elapsed += seconds
  }

  draw(ctx: CanvasRenderingContext2D): void {
    drawEmbroidery(ctx, this)
  }

  press(point: Point): void {
    this.cursor = null
    this.toggle(getCellAt(point, this.motif.rows))
  }

  release(): void {}

  keyDown(key: string): void {
    if (key in ARROWS) this.moveCursor(ARROWS[key])
    if (!KEYS.includes(key) || this.isHeld) return

    this.isHeld = true
    if (this.cursor) this.toggle(this.cursor.y * COLUMNS + this.cursor.x)
  }

  keyUp(key: string): void {
    if (KEYS.includes(key)) this.isHeld = false
  }

  private get wrongCount(): number {
    return [...this.crosses].filter((cell) => !this.motif.cells.has(cell)).length
  }

  /** Pose une croix, ou l'enlève si elle y est déjà. */
  private toggle(cell: number | null): void {
    if (cell === null || this.look > 0 || this.score !== null) return

    if (!this.crosses.delete(cell)) this.crosses.add(cell)
  }

  private moveCursor({ x, y }: Point): void {
    const from = this.cursor ?? { x: 0, y: 0 }

    this.cursor = {
      x: Math.min(COLUMNS - 1, Math.max(0, from.x + x)),
      y: Math.min(this.motif.rows - 1, Math.max(0, from.y + y)),
    }
  }
}
