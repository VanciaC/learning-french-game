import type { InstrumentId } from './instruments'
import { getChord, getPitch } from './notes'
import type { Part, Tune } from './tunes'

export type Note = {
  pitch: number
  /** En secondes depuis le début de l'air. */
  start: number
  duration: number
  /** De 0 à 1. */
  volume: number
  instrument: InstrumentId
}

export type Score = { notes: Note[]; duration: number }

const LEAD_VOLUME = 0.36

/** Combien de cases tient la note : elle, plus tous les « - » qui suivent. */
function getLength(words: string[], index: number): number {
  const end = words.findIndex((word, other) => other > index && word !== '-')

  return (end === -1 ? words.length : end) - index
}

/** « 1 » est la première note de l'accord, « 3 » la troisième. Après la dernière, on recommence une octave plus haut. */
function getChordNote(chord: number[], rank: number): number {
  return chord[(rank - 1) % chord.length] + 12 * Math.floor((rank - 1) / chord.length)
}

/** Ce que joue un mot de l'accompagnement : « x » pour tout l'accord, un chiffre pour une seule de ses notes. */
function getPartPitches(word: string, chord: number[]): number[] {
  return word === 'x' ? chord : [getChordNote(chord, Number(word))]
}

/** Transforme la partition écrite en notes à jouer : la mélodie, plus chaque partie de l'accompagnement. */
export function writeScore({ tempo, beats, swing = 0, lead, chords, melody, parts }: Tune): Score {
  const eighth = 30 / tempo
  const barDuration = beats * eighth

  /** Lit une mesure, mot par mot. Elle est coupée en autant de cases égales qu'elle a de mots. */
  function readBar(
    line: string,
    bar: number,
    { instrument, volume }: Pick<Part, 'instrument' | 'volume'>,
    getPitches: (word: string) => number[],
  ): Note[] {
    const words = line.split(' ')
    const step = barDuration / words.length

    return words.flatMap((word, index) => {
      if (word === '-' || word === '.') return []

      // Le swing retarde une croche sur deux : c'est ce qui fait balancer le jazz.
      const delay = words.length === beats && index % 2 === 1 ? swing * eighth : 0

      return getPitches(word).map((pitch): Note => ({
        pitch,
        start: bar * barDuration + index * step + delay,
        duration: getLength(words, index) * step - delay,
        volume,
        instrument,
      }))
    })
  }

  const notes = chords.flatMap((chord, bar) => [
    ...readBar(melody[bar], bar, { instrument: lead, volume: LEAD_VOLUME }, (word) => [getPitch(word)]),
    ...parts.flatMap((part) =>
      readBar(part.bars[bar % part.bars.length], bar, part, (word) => getPartPitches(word, getChord(chord, part.octave))),
    ),
  ])

  return { notes: notes.sort((a, b) => a.start - b.start), duration: chords.length * barDuration }
}
