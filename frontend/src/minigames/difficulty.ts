import type { GameOptions } from './MiniGame'

export type Difficulty = {
  /** Multiplie la vitesse du jeu : au-dessus de 1, il va plus vite. */
  tempo: number
  /** Multiplie la zone où tous les points sont gagnés : au-dessus de 1, elle est plus large. */
  margin: number
}

/**
 * Du moins cher au plus cher : chaque tissu est nettement plus dur que le précédent.
 * L'écart entre deux tissus doit rester plus grand que le hasard d'une partie (RANDOM_TEMPOS).
 */
const FABRICS: Record<string, Difficulty> = {
  cotton: { tempo: 0.9, margin: 1.35 },
  linen: { tempo: 1, margin: 1.1 },
  merino: { tempo: 1.12, margin: 0.9 },
  silk: { tempo: 1.25, margin: 0.7 },
}

/** Le petit écart de vitesse tiré au sort pendant une partie, pour ne pas jouer de mémoire. */
export const RANDOM_TEMPOS = [0.95, 1, 1.05]

/** Du plus facile au plus difficile. La vitesse de chaque vêtement est réglée dans chaque jeu. */
const GARMENT_MARGINS: Record<string, number> = {
  scrunchie: 1.3,
  beanie: 1.25,
  collar: 1.25,
  scarf: 1.15,
  tote: 1.1,
  skirt: 1.05,
  cushion: 1,
  cardigan: 1,
  shirt: 0.95,
  blanket: 0.9,
  dress: 0.85,
  coat: 0.75,
}

/** Le même coup de pouce pour tous les outils : surtout de la marge, et presque pas de vitesse, sinon tout devient trop facile. */
const TOOL: Difficulty = { tempo: 0.95, margin: 1.25 }
const NONE: Difficulty = { tempo: 1, margin: 1 }

/** La marge de tout le monde, quelle que soit la difficulté : sous 1, un sans-faute se mérite. */
const BASE_MARGIN = 0.8

/** Par défaut, au bord de la zone : de quoi se rattraper, sans doubler la bande claire. */
const FALL_OFF = 7

/** Le tissu et le vêtement compliquent la partie, l'outil la facilite. */
export function getDifficulty({ garment, hasTool }: GameOptions): Difficulty {
  const fabric = FABRICS[garment.fabric] ?? NONE
  const tool = hasTool ? TOOL : NONE

  return {
    tempo: fabric.tempo * tool.tempo,
    margin: BASE_MARGIN * fabric.margin * (GARMENT_MARGINS[garment.pattern] ?? 1) * tool.margin,
  }
}

export const MAX_LEVEL = 10
/** Le chouchou en coton avec l'outil, et le manteau en soie sans l'outil. */
const EASIEST = 0.487
const HARDEST = 2.976

/** La difficulté à afficher, de 1 à 10 : plus vite et moins de marge, donc plus dur. */
export function getLevel(options: GameOptions): number {
  const { tempo, margin } = getDifficulty(options)
  const position = Math.log(tempo / margin / EASIEST) / Math.log(HARDEST / EASIEST)

  return Math.min(MAX_LEVEL, Math.max(1, Math.round(1 + position * (MAX_LEVEL - 1))))
}

/** Note un écart de 1 (dans la tolérance) à 0 (« fallOff » pixels plus loin). */
export function ratePrecision(distance: number, tolerance: number, fallOff = FALL_OFF): number {
  return Math.min(1, Math.max(0, 1 - (distance - tolerance) / fallOff))
}
