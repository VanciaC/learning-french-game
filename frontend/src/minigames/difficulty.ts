import type { GameOptions } from './MiniGame'

export type Difficulty = {
  /** Multiplie la vitesse du jeu : au-dessus de 1, il va plus vite. */
  tempo: number
  /** Multiplie la zone où tous les points sont gagnés : au-dessus de 1, elle est plus large. */
  margin: number
}

/** Plus le tissu est précieux, plus il file vite entre les doigts et moins il pardonne. */
const FABRICS: Record<string, Difficulty> = {
  cotton: { tempo: 0.9, margin: 1.2 },
  linen: { tempo: 1, margin: 1 },
  merino: { tempo: 1.1, margin: 0.95 },
  silk: { tempo: 1.2, margin: 0.8 },
}

/** Du plus facile au plus difficile. La vitesse de chaque vêtement est réglée dans chaque jeu. */
const GARMENT_MARGINS: Record<string, number> = {
  scrunchie: 1.25,
  beanie: 1.2,
  collar: 1.2,
  scarf: 1.15,
  tote: 1.1,
  skirt: 1.05,
  cushion: 1.05,
  cardigan: 1,
  shirt: 1,
  blanket: 0.95,
  dress: 0.9,
  coat: 0.8,
}

/** Le même coup de pouce pour tous les outils : assez fort pour se voir et se sentir. */
const TOOL: Difficulty = { tempo: 0.7, margin: 1.8 }
const NONE: Difficulty = { tempo: 1, margin: 1 }

const FALL_OFF = 8

/** Le tissu et le vêtement compliquent la partie, l'outil la facilite. */
export function getDifficulty({ garment, hasTool }: GameOptions): Difficulty {
  const fabric = FABRICS[garment.fabric] ?? NONE
  const tool = hasTool ? TOOL : NONE

  return {
    tempo: fabric.tempo * tool.tempo,
    margin: fabric.margin * (GARMENT_MARGINS[garment.pattern] ?? 1) * tool.margin,
  }
}

/** Note un écart de 1 (dans la tolérance) à 0 (« fallOff » pixels plus loin). */
export function ratePrecision(distance: number, tolerance: number, fallOff = FALL_OFF): number {
  return Math.min(1, Math.max(0, 1 - (distance - tolerance) / fallOff))
}
