import type { PlaceId } from '../village/places'

export type TuneId = PlaceId | 'village' | 'night'

export type Tune = {
  /** Noires par minute. */
  tempo: number
  /** 8 croches par mesure, ou 6 pour une valse. */
  beats: 8 | 6
  wave: OscillatorType
  /** Un accord par mesure. L'accompagnement s'en déduit. */
  chords: string[]
  /** Une mesure par ligne, une croche par mot : une note, « - » pour la tenir, « . » pour se taire. */
  melody: string[]
}

/** Des airs composés pour le jeu : ils tournent en boucle, sans aucun fichier son. */
export const TUNES: Record<TuneId, Tune> = {
  village: {
    tempo: 84, beats: 8, wave: 'triangle',
    chords: ['C', 'Am', 'F', 'G', 'Em', 'Am', 'F', 'G'],
    melody: [
      'E5 - G5 - E5 - D5 C5', 'C5 - E5 - A4 - - .', 'A4 - C5 - F5 - E5 C5', 'D5 - - - B4 - D5 .',
      'E5 - G5 - B5 - G5 E5', 'A5 - E5 - C5 - - .', 'F5 - E5 D5 C5 - A4 -', 'B4 - D5 - G4 - - .',
    ],
  },
  workshop: {
    tempo: 72, beats: 8, wave: 'triangle',
    chords: ['Fmaj7', 'Dm7', 'Bb', 'C', 'Fmaj7', 'Dm7', 'Bb', 'C'],
    melody: [
      'A4 - C5 - E5 - C5 -', 'D5 - - A4 F4 - - .', 'D5 - F5 - D5 C5 Bb4 -', 'C5 - - - G4 - - .',
      'A4 - C5 - F5 - E5 C5', 'D5 - A4 - F4 - A4 -', 'Bb4 - D5 - F5 - D5 Bb4', 'C5 - G4 - E4 - - .',
    ],
  },
  shop: {
    tempo: 104, beats: 6, wave: 'triangle',
    chords: ['G', 'Em', 'C', 'D', 'G', 'Em', 'Am', 'D'],
    melody: [
      'B4 - D5 - G5 -', 'E5 - B4 - G4 -', 'C5 - E5 - G5 E5', 'D5 - A4 - F#4 -',
      'B4 - D5 - B5 -', 'G5 - E5 - B4 -', 'C5 - A4 - E5 C5', 'D5 - - - A4 .',
    ],
  },
  bridge: {
    tempo: 88, beats: 8, wave: 'triangle',
    chords: ['D', 'A', 'Bm', 'G', 'D', 'A', 'G', 'A'],
    melody: [
      'F#5 - D5 - A4 - D5 -', 'E5 - C#5 - A4 - - .', 'D5 - F#5 - B4 - D5 -', 'B4 - D5 - G5 - F#5 E5',
      'F#5 - A5 - F#5 - D5 -', 'E5 - - C#5 E5 - - .', 'D5 - B4 - G4 - B4 -', 'A4 - C#5 - E5 - - .',
    ],
  },
  market: {
    tempo: 100, beats: 8, wave: 'triangle',
    chords: ['C', 'F', 'G', 'C', 'Am', 'Dm', 'G', 'C'],
    melody: [
      'G4 . C5 . E5 . C5 .', 'A4 . C5 . F5 - E5 D5', 'D5 . B4 . G4 . B4 .', 'C5 - E5 - G5 - - .',
      'E5 . C5 . A4 . C5 .', 'D5 . F5 . A5 - F5 D5', 'B4 . D5 . G5 . F5 D5', 'E5 - C5 - C5 - - .',
    ],
  },
  cafe: {
    tempo: 108, beats: 6, wave: 'triangle',
    chords: ['Fmaj7', 'Dm7', 'Gm7', 'C7', 'Am7', 'Dm7', 'Gm7', 'C7'],
    melody: [
      'C5 - A4 - E5 -', 'D5 - F5 - C5 -', 'Bb4 - D5 - F5 D5', 'E5 - C5 - G4 -',
      'G5 - E5 - C5 -', 'F5 - D5 - A4 -', 'Bb4 - G4 - D5 -', 'E5 - - - Bb4 .',
    ],
  },
  library: {
    tempo: 60, beats: 8, wave: 'sine',
    chords: ['Am7', 'Fmaj7', 'Cmaj7', 'Em7', 'Am7', 'Dm7', 'Fmaj7', 'Em7'],
    melody: [
      'E5 - - - C5 - A4 -', 'C5 - - - A4 - - .', 'G4 - C5 - E5 - - .', 'D5 - B4 - G4 - - .',
      'A4 - C5 - G5 - E5 -', 'F5 - - - D5 - A4 -', 'C5 - A4 - E5 - - -', 'B4 - - - - - . .',
    ],
  },
  gazette: {
    tempo: 92, beats: 8, wave: 'triangle',
    chords: ['Dm', 'Gm', 'C', 'F', 'Dm', 'Gm', 'A', 'Dm'],
    melody: [
      'D5 . F5 . A5 - F5 .', 'G5 . D5 . Bb4 - D5 .', 'E5 . C5 . G4 . C5 .', 'A4 - C5 - F5 - - .',
      'F5 . D5 . A4 . D5 .', 'Bb4 . D5 . G5 - F5 E5', 'E5 . C#5 . A4 . C#5 .', 'D5 - - - D5 . . .',
    ],
  },
  mill: {
    tempo: 76, beats: 8, wave: 'triangle',
    chords: ['G', 'C', 'G', 'D', 'Em', 'C', 'D', 'G'],
    melody: [
      'D5 - B4 - G4 - B4 -', 'C5 - E5 - G5 - E5 -', 'D5 - - B4 D5 - - .', 'A4 - D5 - F#5 - - .',
      'G5 - E5 - B4 - E5 -', 'C5 - G4 - E5 - C5 -', 'A4 - F#4 - D5 - A4 -', 'B4 - - - G4 - - .',
    ],
  },
  stage: {
    tempo: 84, beats: 8, wave: 'triangle',
    chords: ['Bb', 'Gm', 'Eb', 'F', 'Bb', 'Gm', 'Eb', 'F'],
    melody: [
      'D5 - F5 - Bb5 - F5 -', 'G5 - D5 - Bb4 - - .', 'G4 - Bb4 - Eb5 - D5 C5', 'C5 - A4 - F4 - - .',
      'F5 - D5 - Bb4 - D5 -', 'G5 - Bb5 - G5 - D5 -', 'Eb5 - G5 - Bb4 - Eb5 -', 'F5 - - - C5 - - .',
    ],
  },
  radio: {
    tempo: 74, beats: 8, wave: 'sine',
    chords: ['Ebmaj7', 'Cm7', 'Abmaj7', 'Bb7', 'Ebmaj7', 'Cm7', 'Abmaj7', 'Bb7'],
    melody: [
      'G4 - Bb4 - D5 - - .', 'Eb5 - C5 - G4 - - .', 'C5 - Eb5 - G5 - Eb5 -', 'D5 - Bb4 - F4 - Ab4 -',
      'Bb4 - G4 - D5 - Bb4 -', 'C5 - - Eb5 G5 - - .', 'Ab5 - - - Eb5 - C5 -', 'D5 - F5 - Bb4 - - .',
    ],
  },
  field: {
    tempo: 70, beats: 8, wave: 'sine',
    chords: ['F', 'C', 'Dm', 'Am', 'Bb', 'F', 'Gm', 'C'],
    melody: [
      'A4 - C5 - F5 - C5 -', 'E5 - - - C5 - G4 -', 'F4 - A4 - D5 - - .', 'C5 - E5 - A4 - - .',
      'D5 - F5 - Bb4 - D5 -', 'C5 - A4 - F5 - - .', 'D5 - Bb4 - G4 - Bb4 -', 'C5 - - - G4 - - .',
    ],
  },
  academy: {
    tempo: 66, beats: 8, wave: 'sine',
    chords: ['Cm', 'Ab', 'Eb', 'Bb', 'Cm', 'Fm', 'G', 'Cm'],
    melody: [
      'G4 - C5 - Eb5 - D5 C5', 'C5 - - - Ab4 - - .', 'Bb4 - Eb5 - G5 - Eb5 -', 'F5 - - - D5 - - .',
      'Eb5 - C5 - G5 - Eb5 -', 'F5 - Ab5 - C5 - F5 -', 'D5 - B4 - G4 - B4 -', 'C5 - - - - - . .',
    ],
  },
  night: {
    tempo: 56, beats: 8, wave: 'sine',
    chords: ['Fmaj7', 'Em7', 'Dm7', 'Cmaj7', 'Fmaj7', 'Em7', 'Dm7', 'Cmaj7'],
    melody: [
      'A4 - - - E5 - C5 -', 'B4 - - - G4 - - .', 'F4 - A4 - D5 - C5 A4', 'G4 - - - E4 - - .',
      'C5 - - - A4 - E5 -', 'D5 - - - B4 - - .', 'A4 - F4 - C5 - A4 -', 'E4 - - - - - . .',
    ],
  },
}
