import type { Note, Score } from '../../sound/score'
import type { Garment } from '../../types/Sewing'
import { getDifficulty, ratePrecision } from '../difficulty'
import type { GameOptions, MiniGame, Point } from '../MiniGame'
import { countMissed, getScore, isBotched } from '../score'
import { getDraft, type Pedal } from './draft'
import { drawWeaving } from './drawWeaving'
import { getFeel, type Feel } from './fabrics'
import { COUNT_IN, writeSong, type Cue, type Gesture, type Song } from './song'

/** Noires par minute, pour une difficulté moyenne. */
const TEMPO = 104
/** La difficulté change la vitesse, mais moins qu'ailleurs : trop lent, un rythme ne se sent plus. */
const TEMPO_EFFECT = 0.6
/** L'écart permis autour d'un geste, puis celui où il perd ses points peu à peu, en secondes. */
const TOLERANCE = 0.035
const FALL_OFF = 0.065
/** Un geste au milieu de nulle part coûte la moitié d'un geste réussi. */
const STRAY_COST = 0.5
const COMB_SECONDS = 0.2
const MISS: Note[] = [{ pitch: 46, start: 0, duration: 0.12, volume: 0.5, instrument: 'musicBox' }]

/** gap : négatif si le peigne est tombé trop tôt, positif s'il est tombé trop tard ou jamais. */
type Row = { pedal: Pedal; quality: number; gap: number }
/** La réponse à un geste attendu. played est null si la joueuse n'a rien fait. */
type Answer = { quality: number; gap: number; played: Gesture | null }

const KEYS: Record<string, Gesture> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'comb', ' ': 'comb' }

/** Un jeu de rythme : chaque rang est une mesure, et chaque geste joue sa note de la mélodie. */
export class WeavingGame implements MiniGame {
  readonly garment: Garment
  readonly draft: Pedal[]
  readonly feel: Feel
  readonly song: Song
  readonly tolerance: number
  /** Une réponse par geste attendu, dans le même ordre que song.cues. */
  readonly answers: (Answer | undefined)[] = []
  /** Le temps passé depuis le début de l'air. */
  time = 0

  private strays = 0
  private combedAt = -COMB_SECONDS
  private readonly playNotes: (notes: Note[]) => void
  private readonly heldKeys = new Set<string>()

  constructor(options: GameOptions) {
    const { garment, playNotes = () => {} } = options
    const { tempo, margin } = getDifficulty(options)

    this.garment = garment
    this.playNotes = playNotes
    this.draft = getDraft(garment.pattern)
    this.feel = getFeel(garment.fabric)
    this.song = writeSong(this.draft, this.feel, TEMPO * tempo ** TEMPO_EFFECT)
    this.tolerance = TOLERANCE * margin
  }

  get music(): Score {
    return this.song.backing
  }

  get progress(): number {
    return this.rows.length / this.draft.length
  }

  get secondsLeft(): number {
    return Math.max(0, this.song.backing.duration - this.time)
  }

  get score(): number | null {
    if (this.secondsLeft > 0) return null

    const total = this.qualities.reduce((sum, quality) => sum + quality, 0) - this.strays * STRAY_COST

    return getScore(Math.max(0, total) / this.song.cues.length, this.hasBigMistake)
  }

  /** Trop de gestes ratés, et le tissu est troué. */
  get hasBigMistake(): boolean {
    return isBotched(countMissed(this.qualities, this.song.cues.length), this.song.cues.length)
  }

  /** Le rang en cours, ou -1 pendant qu'on compte. Une pédale enfoncée un peu tôt ouvre déjà le suivant. */
  get row(): number {
    const row = Math.floor((this.time - COUNT_IN * this.song.beat) / this.song.bar)
    const next = this.song.cues.findIndex((cue) => cue.row === row + 1)

    return Math.min(this.draft.length - 1, this.answers[next] ? row + 1 : row)
  }

  /** Un résultat par rang déjà fini. */
  get rows(): Row[] {
    return this.draft.slice(0, Math.max(0, this.row)).map((pedal, row) => {
      const answers = this.getRowAnswers(row)

      return {
        pedal,
        quality: Math.min(...answers.map(({ quality }) => quality)),
        gap: answers.find(({ quality }) => quality < 1)?.gap ?? 0,
      }
    })
  }

  /** La pédale enfoncée, ou null quand tous les fils sont à plat. */
  get pedal(): Pedal | null {
    const played = this.answers[this.song.cues.findIndex(({ row }) => row === this.row)]?.played

    return played === 'left' || played === 'right' ? played : null
  }

  /** De 0 à 1 : le chemin de la navette. Elle arrive avec le premier coup de peigne. */
  get flight(): number {
    if (this.row < 0) return 0
    const [start, arrival] = this.song.cues.filter(({ row }) => row === this.row)

    return Math.min(1, Math.max(0, (this.time - start.time) / (arrival.time - start.time)))
  }

  /** De 1 à 0 pendant que le peigne tape puis remonte. */
  get beat(): number {
    return Math.max(0, 1 - (this.time - this.combedAt) / COMB_SECONDS)
  }

  update(seconds: number): void {
    this.time += seconds

    this.song.cues.forEach((cue, index) => {
      if (this.time - cue.time <= this.reach || this.answers[index]) return
      this.answers[index] = { quality: 0, gap: this.reach, played: null }
    })
  }

  draw(ctx: CanvasRenderingContext2D): void {
    drawWeaving(ctx, this)
  }

  /** L'image est coupée en trois : pédale gauche, peigne, pédale droite. */
  press({ x }: Point): void {
    this.play(x < 107 ? 'left' : x > 213 ? 'right' : 'comb')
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

  /** Au-delà de cet écart, un geste ne compte plus pour la note visée. */
  private get reach(): number {
    return this.tolerance + FALL_OFF
  }

  /** Sans la bonne pédale, les fils ne s'ouvrent pas : le peigne tasse dans le vide, et le rang est perdu. */
  private get qualities(): number[] {
    const lostRows = this.song.cues.flatMap(({ gesture, row }, index) =>
      gesture !== 'comb' && !this.answers[index]?.quality ? [row] : [],
    )

    return this.song.cues.map(({ row }, index) => (lostRows.includes(row) ? 0 : (this.answers[index]?.quality ?? 0)))
  }

  private getRowAnswers(row: number): Answer[] {
    return this.song.cues.flatMap((cue, index) => {
      const answer = this.answers[index]

      return cue.row === row && answer ? [answer] : []
    })
  }

  private play(gesture: Gesture): void {
    if (this.score !== null) return
    if (gesture === 'comb') this.combedAt = this.time

    const index = this.findCue()
    if (index === -1) {
      // Pendant qu'on compte, chacun peut taper pour prendre le rythme.
      if (this.row >= 0) this.strays++
      this.playNotes(MISS)
      return
    }

    const cue = this.song.cues[index]
    const gap = this.time - cue.time
    const quality = gesture === cue.gesture ? ratePrecision(Math.abs(gap), this.tolerance, FALL_OFF) : 0

    this.answers[index] = { quality, gap, played: gesture }
    this.playNotes(quality > 0 ? [cue.note] : MISS)
  }

  /** Le geste attendu le plus proche de maintenant, parmi ceux qui n'ont pas encore de réponse. */
  private findCue(): number {
    const distance = (cue: Cue) => Math.abs(this.time - cue.time)

    return this.song.cues.reduce((closest, cue, index) => {
      if (this.answers[index] || distance(cue) > this.reach) return closest

      return closest === -1 || distance(cue) < distance(this.song.cues[closest]) ? index : closest
    }, -1)
  }
}
