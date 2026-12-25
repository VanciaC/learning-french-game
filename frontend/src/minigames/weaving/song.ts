import { getChord } from '../../sound/notes'
import type { Note, Score } from '../../sound/score'
import type { Pedal } from './draft'
import type { Feel } from './fabrics'

export type Gesture = Pedal | 'comb'

/** Un geste attendu : quand, lequel, et la note qu'il joue. */
export type Cue = {
  /** En secondes depuis le début de l'air. */
  time: number
  gesture: Gesture
  row: number
  note: Note
}

export type Song = {
  cues: Cue[]
  /** Ce qui joue tout seul. La mélodie manque : c'est la joueuse qui la fait. */
  backing: Score
  /** La durée d'un temps, et celle d'un rang. */
  beat: number
  bar: number
}

/** Les temps comptés avant le premier rang : 1, 2, 3, 4. */
export const COUNT_IN = 4
const EIGHTHS_PER_BAR = 8

/** Quatre accords qui tournent en boucle. Le dernier rang revient toujours à la maison. */
const CHORDS = ['C', 'Am', 'F', 'G']
const LAST_CHORD = 'C'

function getChordName(row: number, count: number): string {
  return row === count - 1 ? LAST_CHORD : CHORDS[row % CHORDS.length]
}

/** Gauche : la basse de l'accord. Droite : une note plus haute. Peigne : l'accord qui monte, un coup après l'autre. */
function getCuePitch(gesture: Gesture, chord: string, position: number): number {
  if (gesture === 'comb') return getChord(chord, 5)[position % 3]

  return getChord(chord, 4)[gesture === 'left' ? 0 : 2]
}

/** Écrit la musique à partir du carton : à chaque nouveau motif, un nouvel air. */
export function writeSong(draft: Pedal[], { beats, swing }: Feel, tempo: number): Song {
  const beat = 60 / tempo
  const bar = (EIGHTHS_PER_BAR / 2) * beat

  /** Où tombe une croche, à partir du début de son rang. */
  const place = (eighth: number) => (Math.floor(eighth / 2) + (eighth % 2) * swing) * beat
  const getStart = (row: number) => COUNT_IN * beat + row * bar

  const cues = draft.flatMap((pedal, row): Cue[] => {
    const chord = getChordName(row, draft.length)
    const create = (gesture: Gesture, eighth: number, position = 0): Cue => ({
      time: getStart(row) + place(eighth),
      gesture,
      row,
      note: { pitch: getCuePitch(gesture, chord, position), start: 0, duration: beat * 0.7, volume: 0.6, instrument: 'musicBox' },
    })

    return [create(pedal, 0), ...beats[pedal].map((eighth, position) => create('comb', eighth, position))]
  })

  const count = Array.from({ length: COUNT_IN }, (_, index): Note => (
    { pitch: index === 0 ? 84 : 79, start: index * beat, duration: 0.08, volume: 0.5, instrument: 'musicBox' }
  ))

  const backing = draft.flatMap((_, row): Note[] => {
    const chord = getChordName(row, draft.length)
    const start = getStart(row)
    const [root] = getChord(chord, 2)

    return [
      { pitch: root, start, duration: beat * 1.8, volume: 0.4, instrument: 'musicBox' },
      { pitch: root + 12, start: start + 2 * beat, duration: beat * 1.8, volume: 0.3, instrument: 'musicBox' },
      ...[1, 3].flatMap((time) => getChord(chord, 4).map((pitch): Note => (
        { pitch, start: start + time * beat, duration: beat * 0.4, volume: 0.12, instrument: 'soft' }
      ))),
      // Un petit tic à chaque croche : on entend où tombent les gestes.
      ...Array.from({ length: EIGHTHS_PER_BAR }, (_, eighth): Note => (
        { pitch: 96, start: start + place(eighth), duration: 0.03, volume: eighth % 2 ? 0.15 : 0.3, instrument: 'tick' }
      )),
    ]
  })

  return { cues, backing: { notes: [...count, ...backing], duration: getStart(draft.length) }, beat, bar }
}
