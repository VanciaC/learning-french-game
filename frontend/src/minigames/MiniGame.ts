import type { Note, Score } from '../sound/score'
import type { Garment } from '../types/Sewing'

export type Point = { x: number; y: number }

export type GameOptions = {
  garment: Garment
  hasTool: boolean
  /** Fait entendre un geste. Sans elle, le jeu est muet mais se joue pareil. */
  playNotes?: (notes: Note[]) => void
}

/** Ce que tout mini-jeu doit savoir faire pour tourner dans MiniGameCanvas. */
export interface MiniGame {
  /** L'avancement, de 0 à 1. */
  readonly progress: number
  readonly secondsLeft: number
  /** La note sur 100, ou null tant que la partie n'est pas finie. */
  readonly score: number | null
  /** Brûlure, trou, point raté… Une seule suffit pour bloquer la note sous 50. */
  readonly hasBigMistake: boolean

  /** L'accompagnement d'un jeu de rythme. Son début est aussi celui de la partie. */
  readonly music?: Score

  update(seconds: number): void
  draw(ctx: CanvasRenderingContext2D): void

  press(point: Point): void
  /** Seulement pour les jeux où on glisse le doigt ou la souris. */
  moveTo?(point: Point): void
  release(): void
  keyDown(key: string): void
  keyUp(key: string): void
}
