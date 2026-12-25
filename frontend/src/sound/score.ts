import { getChord, getPitch } from './notes'
import type { Tune } from './tunes'

export type Note = {
  pitch: number
  /** En secondes depuis le début de l'air. */
  start: number
  duration: number
  /** De 0 à 1. */
  volume: number
  wave: OscillatorType
}

export type Score = { notes: Note[]; duration: number }

const MELODY_VOLUME = 0.4
const CHORD_VOLUME = 0.1
const BASS_VOLUME = 0.32

/** Les croches où l'on pose l'accord, selon la mesure. */
const STRUM: Record<Tune['beats'], number[]> = { 8: [1, 3, 5, 7], 6: [2, 4] }

/** Combien de croches tient la note : elle, plus tous les « - » qui suivent. */
function getLength(words: string[], index: number): number {
  const end = words.findIndex((word, other) => other > index && word !== '-')

  return (end === -1 ? words.length : end) - index
}

/** Transforme la partition écrite en notes à jouer : la mélodie, une basse et des accords légers. */
export function writeScore({ tempo, beats, wave, chords, melody }: Tune): Score {
  const eighth = 30 / tempo

  const notes = melody.flatMap((line, bar) => {
    const start = bar * beats * eighth
    const words = line.split(' ')

    const lead = words.flatMap((word, index): Note[] => {
      if (word === '-' || word === '.') return []

      return [{
        pitch: getPitch(word),
        start: start + index * eighth,
        duration: getLength(words, index) * eighth,
        volume: MELODY_VOLUME,
        wave,
      }]
    })

    const [root] = getChord(chords[bar], 2)
    const bass: Note = { pitch: root, start, duration: beats * eighth, volume: BASS_VOLUME, wave: 'triangle' }

    const strums = STRUM[beats].flatMap((index) =>
      getChord(chords[bar], 4).map((pitch): Note => ({
        pitch,
        start: start + index * eighth,
        duration: eighth,
        volume: CHORD_VOLUME,
        wave: 'sine',
      })),
    )

    return [...lead, bass, ...strums]
  })

  return {
    notes: notes.sort((a, b) => a.start - b.start),
    duration: melody.length * beats * eighth,
  }
}
