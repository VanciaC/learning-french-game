const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const ACCIDENTALS: Record<string, number> = { '': 0, '#': 1, b: -1 }

/** Les notes d'un accord, en demi-tons au-dessus de sa première note. */
const CHORDS: Record<string, number[]> = {
  '': [0, 4, 7],
  m: [0, 3, 7],
  7: [0, 4, 7, 10],
  m7: [0, 3, 7, 10],
  maj7: [0, 4, 7, 11],
}

/** « C5 » vaut 72 : le numéro que les claviers électroniques donnent à cette note. */
export function getPitch(note: string): number {
  const [, letter, accidental, octave] = /^([A-G])([#b]?)(\d)$/.exec(note)!

  return SEMITONES[letter] + ACCIDENTALS[accidental] + (Number(octave) + 1) * 12
}

/** « Am7 » donne les notes la, do, mi, sol, à partir de l'octave demandée. */
export function getChord(name: string, octave: number): number[] {
  const [, root, quality] = /^([A-G][#b]?)(.*)$/.exec(name)!
  const first = getPitch(root + octave)

  return CHORDS[quality].map((interval) => first + interval)
}

/** Douze demi-tons doublent la fréquence, et le la 69 vibre 440 fois par seconde. */
export function getFrequency(pitch: number): number {
  return 440 * 2 ** ((pitch - 69) / 12)
}
