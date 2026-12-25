import { expect, it } from 'vitest'
import { getChord, getFrequency, getPitch } from './notes'
import { writeScore } from './score'
import { TUNES, type Tune } from './tunes'

const TUNE: Tune = {
  tempo: 60, beats: 8, lead: 'soft', chords: ['C'], melody: ['. . . . . . . .'], parts: [],
}

it('accorde le la à 440 Hz', () => {
  expect(getFrequency(getPitch('A4'))).toBe(440)
  expect(getFrequency(getPitch('A5'))).toBe(880)
})

it('tient une note tant qu’il y a des tirets', () => {
  const { notes } = writeScore({ ...TUNE, melody: ['C5 - - . E5 - . .'] })

  expect(notes.map(({ start, duration }) => [start, duration])).toEqual([[0, 1.5], [2, 1]])
})

it('suit les accords : une note par chiffre, tout l’accord pour un x', () => {
  const part = { instrument: 'harp', octave: 4, volume: 0.1 } as const

  const getPitches = (bar: string) => writeScore({ ...TUNE, parts: [{ ...part, bars: [bar] }] }).notes.map(({ pitch }) => pitch)

  expect(getPitches('1 . 3 . 4 . . .')).toEqual([60, 67, 72])
  expect(getPitches('x - - - - - - -')).toEqual([60, 64, 67])
})

it('retarde une croche sur deux quand l’air balance', () => {
  const { notes } = writeScore({ ...TUNE, swing: 0.5, melody: ['C5 C5 C5 . . . . .'] })

  expect(notes.map(({ start }) => start)).toEqual([0, 0.75, 1])
})

it('donne à chaque lieu son propre accompagnement', () => {
  const arrangements = Object.values(TUNES).map(({ lead, parts }) => JSON.stringify([lead, parts]))

  expect(new Set(arrangements).size).toBe(arrangements.length)
})

// Une mesure trop courte décalerait tout, et une fausse note sur un temps fort s'entendrait.
it.each(Object.entries(TUNES))('écrit un air juste (%s)', (_, { beats, chords, melody, parts }) => {
  expect(melody).toHaveLength(chords.length)

  melody.forEach((line, bar) => {
    const words = line.split(' ')
    expect(words, line).toHaveLength(beats)

    const allowed = getChord(chords[bar], 4).map((pitch) => pitch % 12)
    const accents = [words[0], beats === 8 ? words[4] : words[0]].filter((word) => word !== '-' && word !== '.')
    accents.forEach((note) => expect(allowed, `${note} sur ${chords[bar]}`).toContain(getPitch(note) % 12))
  })

  // Une partie écrit une ou deux cases par croche, et ne tombe que sur les notes de l'accord.
  parts.flatMap(({ bars }) => bars).forEach((line) => expect([beats, beats * 2], line).toContain(line.split(' ').length))
})
