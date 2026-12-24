import type { Garment } from '../../types/Sewing'
import { getDifficulty, ratePrecision } from '../difficulty'
import type { GameOptions, MiniGame, Point } from '../MiniGame'
import { countMissed, getScore, isBotched } from '../score'
import { getDraft, type Pedal, type Pick } from './draft'
import { drawWeaving } from './drawWeaving'
import { getFeel, type Feel } from './fabrics'

/** La navette part d'un bord du métier (0), et la zone verte l'attend de l'autre côté. */
export const ZONE = 200
/** Au-delà, la navette tombe du métier : le rang est raté. */
const EDGE = 226
/** La moitié de la zone verte, en pixels. */
const TOLERANCE = 6
const FALL_OFF = 14
const SECONDS_PER_PICK = 2.8
const BEAT_SECONDS = 0.25
/** Le temps pour choisir sa pédale. Après, le peigne retombe sans fil. */
const PEDAL_SECONDS = 1.2

type Gesture = Pedal | 'beat'
/** gap : l'écart avec la zone verte, négatif si le peigne est tombé trop tôt. */
type Row = { pedal: Pedal; quality: number; gap: number }

const KEYS: Record<string, Gesture> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'beat', ' ': 'beat' }

export class WeavingGame implements MiniGame {
  readonly garment: Garment
  readonly draft: Pick[]
  /** Un résultat par rang déjà tassé. */
  readonly rows: Row[] = []
  /** La pédale enfoncée, ou null quand tous les fils sont à plat. */
  pedal: Pedal | null = null
  /** Le chemin parcouru par la navette dans la foule, en pixels. */
  travelled = 0
  /** De 1 à 0 : ce qu'il reste du temps pour choisir la pédale. */
  patience = 1
  /** De 1 à 0 pendant que le peigne tape puis remonte. */
  beat = 0

  readonly tolerance: number
  readonly feel: Feel
  private readonly tempo: number
  private readonly duration: number
  private elapsed = 0
  private readonly heldKeys = new Set<string>()

  constructor(options: GameOptions) {
    const { garment } = options
    const { tempo, margin } = getDifficulty(options)

    this.garment = garment
    this.draft = getDraft(garment.pattern)
    this.feel = getFeel(garment.fabric)
    this.tempo = tempo
    this.tolerance = TOLERANCE * margin
    this.duration = (this.draft.length * SECONDS_PER_PICK) / tempo
  }

  get progress(): number {
    return this.rows.length / this.draft.length
  }

  get secondsLeft(): number {
    return Math.max(0, this.duration - this.elapsed)
  }

  get score(): number | null {
    if (this.rows.length < this.draft.length && this.secondsLeft > 0) return null

    const total = this.rows.reduce((sum, { quality }) => sum + quality, 0)

    return getScore(total / this.draft.length, this.hasBigMistake)
  }

  /** Un rang raté coûte des points. Trop de rangs ratés, et le tissu est troué. */
  get hasBigMistake(): boolean {
    const qualities = this.rows.map(({ quality }) => quality)

    return isBotched(countMissed(qualities, this.draft.length), this.draft.length)
  }

  update(seconds: number): void {
    this.elapsed += seconds
    this.beat = Math.max(0, this.beat - seconds / BEAT_SECONDS)
    if (this.score !== null) return

    if (!this.pedal) {
      this.patience -= (seconds * this.tempo) / PEDAL_SECONDS
      if (this.patience <= 0) this.addRow(this.nextPick.pedal, 0, -ZONE)
      return
    }

    const pace = this.feel.getPace(this.travelled / ZONE)
    this.travelled += this.nextPick.speed * this.tempo * pace * seconds
    if (this.travelled >= EDGE) this.addRow(this.pedal, 0, this.travelled - ZONE)
  }

  draw(ctx: CanvasRenderingContext2D): void {
    drawWeaving(ctx, this)
  }

  /** L'image est coupée en trois : pédale gauche, peigne, pédale droite. */
  press({ x }: Point): void {
    this.play(x < 107 ? 'left' : x > 213 ? 'right' : 'beat')
  }

  release(): void {}

  keyDown(key: string): void {
    if (!(key in KEYS) || this.heldKeys.has(key)) return

    this.heldKeys.add(key)
    this.play(KEYS[key])
  }

  keyUp(key: string): void {
    this.heldKeys.delete(key)
  }

  /** On ouvre la foule avec une pédale, puis on tasse avec le peigne : jamais l'inverse. */
  private play(gesture: Gesture): void {
    if (this.score !== null) return

    if (gesture === 'beat') {
      if (this.pedal) this.packRow()
    } else {
      this.pedal ??= gesture
    }
  }

  private get nextPick(): Pick {
    return this.draft[this.rows.length]
  }

  /** Le peigne tasse le fil que la navette vient de passer, et le rang est noté. */
  private packRow(): void {
    if (!this.pedal) return

    const gap = this.travelled - ZONE
    const isRight = this.pedal === this.nextPick.pedal
    const quality = isRight ? ratePrecision(Math.abs(gap), this.tolerance, FALL_OFF) : 0

    this.addRow(this.pedal, quality, gap)
  }

  /** La foule se referme, et le métier est prêt pour le rang suivant. */
  private addRow(pedal: Pedal, quality: number, gap: number): void {
    this.rows.push({ pedal, quality, gap })
    this.pedal = null
    this.travelled = 0
    this.patience = 1
    this.beat = 1
  }
}
