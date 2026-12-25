import { expect, it } from 'vitest'
import { getChord, getFrequency, getPitch } from './notes'
import { writeScore } from './score'
import { TUNES, type Tune } from './tunes'

it('accorde le la à 440 Hz', () => {
  expect(getFrequency(getPitch('A4'))).toBe(440)
  expect(getFrequency(getPitch('A5'))).toBe(880)
})

it('tient une note tant qu’il y a des tirets', () => {
  const tune: Tune = { tempo: 60, beats: 8, wave: 'sine', chords: ['C'], melody: ['C5 - - . E5 - . .'] }

  const lead = writeScore(tune).notes.filter(({ volume }) => volume === 0.4)

  expect(lead.map(({ start, duration }) => [start, duration])).toEqual([[0, 1.5], [2, 1]])
})

// Une mesure trop courte décalerait tout, et une fausse note sur un temps fort s'entendrait.
it.each(Object.entries(TUNES))('écrit un air juste (%s)', (_, { beats, chords, melody }) => {
  expect(melody).toHaveLength(chords.length)

  melody.forEach((line, bar) => {
    const words = line.split(' ')
    expect(words, line).toHaveLength(beats)

    const allowed = getChord(chords[bar], 4).map((pitch) => pitch % 12)
    const accents = [words[0], beats === 8 ? words[4] : words[0]].filter((word) => word !== '-' && word !== '.')
    accents.forEach((note) => expect(allowed, `${note} sur ${chords[bar]}`).toContain(getPitch(note) % 12))
  })
})
