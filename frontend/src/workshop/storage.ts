export type HolderCode = 'hanger' | 'peg' | 'shelf' | 'mat'

/** Une rangée du décor, en pixels du dessin (320 de large). */
type Row = {
  left: number
  width: number
  /** Le côté d'un vêtement. */
  size: number
  /** La hauteur où le vêtement est tenu. */
  y: number
  /** Les places vides qu'on montre quand même. */
  minimum: number
}

/** Où se range un modèle, et la ligne de son dessin (sur 72) qui touche le cintre, la patère ou la planche. */
type Storage = { holder: HolderCode; anchor: number }

export const SCENE = { width: 320, height: 270 }
const DRAWING = 72

export const ROWS: Record<HolderCode, Row> = {
  hanger: { left: 14, width: 292, size: 72, y: 27, minimum: 4 },
  peg: { left: 7, width: 140, size: 58, y: 104, minimum: 2 },
  shelf: { left: 173, width: 140, size: 58, y: 158, minimum: 0 },
  mat: { left: 6, width: 308, size: 60, y: 180, minimum: 0 },
}

const STORAGES: Record<string, Storage> = {
  cardigan: { holder: 'hanger', anchor: 8 },
  shirt: { holder: 'hanger', anchor: 10 },
  dress: { holder: 'hanger', anchor: 7 },
  coat: { holder: 'hanger', anchor: 10 },
  // La jupe tient à la barre du cintre, plus bas que les épaules.
  skirt: { holder: 'hanger', anchor: -1 },
  // La patère passe dans le trou du chouchou, et sous l'anse du sac.
  scrunchie: { holder: 'peg', anchor: 28 },
  tote: { holder: 'peg', anchor: 10 },
  scarf: { holder: 'peg', anchor: 7 },
  collar: { holder: 'peg', anchor: 17 },
  beanie: { holder: 'shelf', anchor: 59 },
  blanket: { holder: 'shelf', anchor: 68 },
  cushion: { holder: 'shelf', anchor: 65 },
}

export function getStorage(pattern: string): Storage {
  return STORAGES[pattern] ?? { holder: 'hanger', anchor: 8 }
}

/** Les places d'une rangée se serrent quand elle se remplit, comme sur une vraie tringle : rien ne reste dehors. */
export function getSpot(holder: HolderCode, index: number, count: number, anchor = 0) {
  const { left, width, size, y } = ROWS[holder]
  const step = count > 1 ? Math.min(size + 2, (width - size) / (count - 1)) : 0
  // Une rangée qui n'est pas pleine reste au milieu.
  const margin = (width - size - step * (count - 1)) / 2
  const toPercent = (value: number, total: number) => `${(value / total) * 100}%`

  return {
    left: toPercent(left + margin + step * index, SCENE.width),
    top: toPercent(y - (anchor * size) / DRAWING, SCENE.height),
    width: toPercent(size, SCENE.width),
  }
}
