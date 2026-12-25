import type { Note } from './score'

export type EffectId = 'click' | 'right' | 'wrong' | 'coins' | 'buy' | 'bell' | 'letter'

function sequence(pitches: number[], gap: number, options: Omit<Note, 'pitch' | 'start'>): Note[] {
  return pitches.map((pitch, index) => ({ pitch, start: index * gap, ...options }))
}

/** Un bruitage est un tout petit air. Une erreur reste douce : on ne punit pas l'oreille. */
export const EFFECTS: Record<EffectId, Note[]> = {
  click: sequence([84], 0, { duration: 0.05, volume: 0.25, instrument: 'musicBox' }),
  right: sequence([76, 81], 0.09, { duration: 0.18, volume: 0.5, instrument: 'musicBox' }),
  wrong: sequence([57, 53], 0.13, { duration: 0.22, volume: 0.6, instrument: 'musicBox' }),
  coins: sequence([79, 84, 88, 91], 0.07, { duration: 0.14, volume: 0.4, instrument: 'musicBox' }),
  buy: sequence([88, 81], 0.08, { duration: 0.12, volume: 0.35, instrument: 'musicBox' }),
  bell: sequence([88, 84], 0.28, { duration: 0.5, volume: 0.5, instrument: 'musicBox' }),
  letter: sequence([72], 0, { duration: 0.04, volume: 0.16, instrument: 'musicBox' }),
}
