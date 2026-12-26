import type { PlaceId } from '../village/places'
import type { InstrumentId } from './instruments'

export type TuneId = PlaceId | 'title' | 'village' | 'night'

/** Un instrument de l'accompagnement. Il répète ses mesures en suivant les accords. */
export type Part = {
  instrument: InstrumentId
  /** L'octave où commence l'accord : 2 pour une basse, 4 pour le milieu du clavier. */
  octave: number
  volume: number
  /**
   * Une case par mot : « x » joue tout l'accord, « 1 » sa première note, « - » tient, « . » se tait.
   * Une mesure de 16 mots va deux fois plus vite qu'une mesure de 8.
   */
  bars: string[]
}

export type Tune = {
  /** Noires par minute. */
  tempo: number
  /** 8 croches par mesure, ou 6 pour une valse. */
  beats: 8 | 6
  /** Le retard d'une croche sur deux, de 0 (droit) à 1. */
  swing?: number
  /** L'instrument qui porte la mélodie. */
  lead: InstrumentId
  /** Un accord par mesure. */
  chords: string[]
  /** Une croche par mot : une note, « - » pour la tenir, « . » pour se taire. */
  melody: string[]
  parts: Part[]
}

const repeat = (bar: string, times: number): string[] => Array.from({ length: times }, () => bar)

/** Des airs composés pour le jeu : ils tournent en boucle, sans aucun fichier son. */
export const TUNES: Record<TuneId, Tune> = {
  // L’écran titre. L’air du village, en plus large : il commence seul, la harpe se met à couler, puis il revient.
  title: {
    tempo: 72, beats: 8, lead: 'celesta',
    chords: [
      'D', 'Bm7', 'G', 'A', 'D', 'Bm7', 'Em7', 'A7',
      'G', 'A', 'F#m', 'Bm', 'G', 'D', 'Em7', 'A7',
      'D', 'A', 'Bm', 'F#m', 'G', 'Em7', 'A7', 'D',
    ],
    melody: [
      'F#5 - A5 - F#5 - E5 D5', 'D5 - F#5 - B4 - - .', 'B4 - D5 - G5 - F#5 D5', 'E5 - - - C#5 - - .',
      'F#5 - A5 - D6 - A5 -', 'B5 - - A5 F#5 - - .', 'G5 - F#5 E5 B4 - E5 -', 'E5 - - - - - . .',
      'G5 - - A5 B5 - - -', 'A5 - - G5 E5 - C#5 -', 'A5 - - G5 F#5 - C#5 -', 'D5 - - E5 F#5 - - .',
      'G5 - - A5 B5 - D6 -', 'A5 - - - F#5 - D5 -', 'E5 - G5 - B5 - A5 G5', 'A5 - - - - - . .',
      'F#5 - A5 - F#5 - E5 D5', 'E5 - - - A4 - C#5 -', 'D5 - F#5 - B5 - A5 F#5', 'A5 - - - F#5 - - .',
      'G5 - - F#5 D5 - B4 -', 'E5 - - D5 B4 - G4 -', 'A4 - - C#5 E5 - G5 -', 'F#5 - - - D5 - - .',
    ],
    parts: [
      { instrument: 'strings', octave: 3, volume: 0.17, bars: ['x - - - - - - -'] },
      { instrument: 'bass', octave: 2, volume: 0.26, bars: [...repeat('. . . . . . . .', 4), ...repeat('1 - - - - - - -', 4), ...repeat('1 - - - 3 - - -', 16)] },
      {
        instrument: 'harp', octave: 3, volume: 0.22,
        bars: [
          ...repeat('. . 3 . 5 . 3 .', 8),
          ...repeat('1 2 3 4 5 6 7 6 5 6 5 4 3 4 3 2', 8),
          ...repeat('1 . 3 . 5 . 3 .', 8),
        ],
      },
      // Un scintillement, à la fin de chaque phrase.
      { instrument: 'chimes', octave: 6, volume: 0.07, bars: [...repeat('. . . . . . . .', 3), '. . . . 1 2 3 4'] },
    ],
  },
  // L’air du jeu. Ses premières notes, « mi sol mi ré do », reviennent cachées dans l’air de chaque lieu.
  village: {
    tempo: 84, beats: 8, lead: 'musicBox',
    chords: [
      'C', 'Am', 'F', 'G', 'Em', 'Am', 'F', 'G',
      'F', 'G', 'Em', 'Am', 'Dm', 'G', 'C', 'C',
    ],
    melody: [
      'E5 - G5 - E5 - D5 C5', 'C5 - E5 - A4 - - .', 'A4 - C5 - F5 - E5 C5', 'D5 - - - B4 - D5 .',
      'E5 - G5 - B5 - G5 E5', 'A5 - E5 - C5 - - .', 'F5 - E5 D5 C5 - A4 -', 'B4 - D5 - G4 - - .',
      'A5 - F5 - C5 - F5 -', 'G5 - D5 - B4 - - .', 'G5 - E5 - B4 - E5 -', 'C5 - E5 - A5 - - .',
      'F5 - A5 - F5 - D5 -', 'D5 - F5 - G5 - D5 -', 'E5 - G5 - E5 - D5 C5', 'C5 - - - - - . .',
    ],
    parts: [
      { instrument: 'bass', octave: 2, volume: 0.36, bars: ['1 - - - 3 - - -'] },
      { instrument: 'guitar', octave: 3, volume: 0.3, bars: ['. 1 2 3 4 3 2 3'] },
    ],
  },
  // La machine à coudre ronronne, s’arrête, puis repart.
  workshop: {
    tempo: 72, beats: 8, lead: 'vibraphone',
    chords: [
      'Fmaj7', 'Dm7', 'Bb', 'C', 'Fmaj7', 'Dm7', 'Bb', 'C',
      'Dm7', 'Gm7', 'C7', 'Fmaj7', 'Bb', 'Am7', 'Gm7', 'C7',
    ],
    melody: [
      'A4 - C5 - E5 - C5 -', 'D5 - - A4 F4 - - .', 'D5 - F5 - D5 C5 Bb4 -', 'C5 - - - G4 - - .',
      'A4 - C5 - A4 - G4 F4', 'D5 - A4 - F4 - A4 -', 'Bb4 - D5 - F5 - D5 Bb4', 'C5 - G4 - E4 - - .',
      'F5 - - - D5 - A4 -', 'G5 - - F5 D5 - - .', 'E5 - G5 - Bb4 - - .', 'A4 - C5 - A5 - - .',
      'F5 - D5 - Bb4 - D5 -', 'E5 - C5 - G4 - A4 -', 'Bb4 - - D5 F5 - D5 -', 'E5 - D5 - C5 - - .',
    ],
    parts: [
      { instrument: 'bass', octave: 2, volume: 0.36, bars: ['1 - - - - - . .'] },
      { instrument: 'pizzicato', octave: 4, volume: 0.25, bars: ['1 . 3 . 2 . 3 .'] },
      { instrument: 'tick', octave: 4, volume: 0.19, bars: ['1 1 1 1 1 1 1 1 1 1 1 1 . . . .', '1 1 1 1 1 1 1 1 . . . . . . . .'] },
    ],
  },
  // Une valse de carillon, comme la clochette de la porte.
  shop: {
    tempo: 104, beats: 6, lead: 'chimes',
    chords: [
      'G', 'Em', 'C', 'D', 'G', 'Em', 'Am', 'D',
      'C', 'D', 'Bm', 'Em', 'Am', 'D', 'G', 'G',
    ],
    melody: [
      'B4 - D5 - G5 -', 'E5 - B4 - G4 -', 'C5 - E5 - G5 E5', 'D5 - A4 - F#4 -',
      'B4 - D5 - B5 -', 'G5 - E5 - B4 -', 'C5 - A4 - E5 C5', 'D5 - - - A4 .',
      'E5 - - - G5 -', 'F#5 - - - D5 -', 'D5 - F#5 - B4 -', 'E5 - G5 - B5 -',
      'C5 - E5 - A5 -', 'F#5 - D5 - A4 -', 'B4 - D5 - B4 A4', 'G4 - - - - .',
    ],
    parts: [
      { instrument: 'pizzicato', octave: 2, volume: 0.48, bars: ['1 . . . . .', '3 . . . . .'] },
      { instrument: 'musicBox', octave: 4, volume: 0.17, bars: ['. . x . x .'] },
    ],
  },
  // La rivière : une harpe qui coule sans s’arrêter, et une flûte au-dessus.
  bridge: {
    tempo: 63, beats: 8, lead: 'flute',
    chords: [
      'D', 'A', 'Bm', 'F#m', 'G', 'D', 'G', 'A',
      'Bm', 'G', 'D', 'A', 'Bm', 'G', 'A', 'D',
    ],
    melody: [
      'F#5 - - - - - E5 D5', 'E5 - - - C#5 - - .', 'D5 - - - - - C#5 B4', 'C#5 - - - A4 - - .',
      'B4 - - - D5 - G5 -', 'F#5 - - - D5 - - .', 'G5 - - F#5 B4 - D5 -', 'E5 - - - - - . .',
      'B5 - - - F#5 - D5 -', 'G5 - - - D5 - - .', 'F#5 - - - A5 - F#5 -', 'E5 - - - - - . .',
      'D5 - - E5 F#5 - - -', 'G5 - - F#5 D5 - B4 -', 'C#5 - - - E5 - - -', 'F#5 - A5 - F#5 - E5 D5',
    ],
    parts: [
      { instrument: 'bass', octave: 2, volume: 0.29, bars: ['1 - - - - - - -'] },
      { instrument: 'harp', octave: 3, volume: 0.38, bars: ['1 2 3 4 5 6 5 4 3 4 5 6 5 4 3 2'] },
    ],
  },
  // Un orgue de Barbarie au milieu des étals.
  market: {
    tempo: 104, beats: 8, lead: 'barrelOrgan',
    chords: [
      'C', 'F', 'G', 'C', 'Am', 'Dm', 'G', 'C',
      'F', 'C', 'G', 'C', 'F', 'C', 'D7', 'G',
    ],
    melody: [
      'G4 . C5 . E5 . C5 .', 'A4 . C5 . F5 - E5 D5', 'D5 . B4 . G4 . B4 .', 'C5 - E5 - G5 - - .',
      'E5 . C5 . A4 . C5 .', 'D5 . F5 . A5 - F5 D5', 'B4 . D5 . G5 . F5 D5', 'E5 - G5 - E5 - D5 C5',
      'A5 . A5 . F5 . C5 .', 'G5 . G5 . E5 - - .', 'D5 . E5 F5 G5 . D5 .', 'E5 - C5 - G4 - - .',
      'A4 . C5 . F5 . A5 .', 'G5 . E5 . C5 . E5 .', 'F#5 . E5 . D5 . C5 .', 'B4 . D5 . G4 . . .',
    ],
    parts: [
      { instrument: 'bass', octave: 2, volume: 0.41, bars: ['1 - . . 3 - . .'] },
      { instrument: 'guitar', octave: 4, volume: 0.19, bars: ['. . x . . . x .'] },
      { instrument: 'wood', octave: 4, volume: 0.17, bars: ['. . 1 . . . 1 .', '. . 1 . . . 1 1'] },
    ],
  },
  // Une valse musette à l’accordéon.
  cafe: {
    tempo: 126, beats: 6, lead: 'accordion',
    chords: [
      'Am', 'Dm', 'E7', 'Am', 'Am', 'Dm', 'E7', 'Am',
      'F', 'C', 'Dm', 'Am', 'Dm', 'Am', 'E7', 'E7',
    ],
    melody: [
      'E5 - - - D5 C5', 'D5 - F5 - A5 -', 'G#5 - - - E5 -', 'A5 - E5 - C5 -',
      'E5 - - - D5 C5', 'A4 - D5 - F5 -', 'E5 - D5 - B4 -', 'A4 - - - - .',
      'A5 - - - G5 F5', 'E5 - G5 E5 D5 C5', 'F5 - - - E5 D5', 'E5 - C5 - A4 -',
      'D5 - F5 - A5 -', 'A5 - E5 - C5 -', 'B4 - D5 - G#5 -', 'E5 - - - - .',
    ],
    parts: [
      { instrument: 'bass', octave: 2, volume: 0.43, bars: ['1 - . . . .', '3 - . . . .'] },
      { instrument: 'guitar', octave: 3, volume: 0.25, bars: ['. . x . x .'] },
    ],
  },
  // Presque rien : quelques notes, et l’horloge de la salle de lecture.
  library: {
    tempo: 56, beats: 8, lead: 'musicBox',
    chords: [
      'Am7', 'Fmaj7', 'Cmaj7', 'Em7', 'Am7', 'Dm7', 'Fmaj7', 'Em7',
      'Fmaj7', 'G', 'Em7', 'Am7', 'Fmaj7', 'Cmaj7', 'Dm7', 'Em7',
    ],
    melody: [
      'E5 - - - C5 - - .', 'A4 - - - - - . .', 'G4 - C5 - E5 - - .', 'D5 - - - B4 - - .',
      'A4 - C5 - G5 - - .', 'F5 - - - - - . .', 'C5 - A4 - E5 - - -', 'B4 - - - - - . .',
      'A5 - - - - - . .', 'G5 - - - D5 - - .', 'B4 - - - - - . .', 'C5 - E5 - A4 - - .',
      'A4 - - - C5 - - .', 'E5 - G5 - E5 - D5 C5', 'F5 - - - D5 - - .', 'B4 - - - - - . .',
    ],
    parts: [
      { instrument: 'strings', octave: 3, volume: 0.23, bars: ['x - - - - - - -'] },
      { instrument: 'wood', octave: 4, volume: 0.07, bars: ['1 . . . 1 . . .'] },
    ],
  },
  // Un petit jazz de rédaction : la contrebasse marche, la machine à écrire tape, et sonne en bout de ligne.
  gazette: {
    tempo: 108, beats: 8, swing: 0.3, lead: 'marimba',
    chords: [
      'Dm', 'Gm', 'C', 'F', 'Dm', 'Gm', 'A', 'Dm',
      'Bb', 'C', 'Am', 'Dm', 'Gm', 'A7', 'Dm', 'Dm',
    ],
    melody: [
      'D5 . F5 . A5 - F5 .', 'G5 . D5 . Bb4 - D5 .', 'E5 . C5 . G4 . C5 .', 'A4 - C5 - F5 - - .',
      'F5 . D5 . A4 . D5 .', 'Bb4 . D5 . G5 - F5 E5', 'E5 . C#5 . A4 . C#5 .', 'D5 - - - D5 . . .',
      'D5 . Bb4 D5 F5 . . .', 'E5 . C5 E5 G5 . . .', 'E5 . A4 C5 E5 - - .', 'D5 . F5 E5 D5 . . .',
      'Bb4 . D5 . G5 . F5 .', 'E5 . C#5 . A4 . . .', 'F5 - A5 - F5 - E5 D5', 'D5 . . . . . . .',
    ],
    parts: [
      { instrument: 'pizzicato', octave: 2, volume: 0.54, bars: ['1 . 2 . 3 . 2 .'] },
      { instrument: 'electricPiano', octave: 3, volume: 0.17, bars: ['. x . . . x . .'] },
      { instrument: 'tick', octave: 4, volume: 0.3, bars: ['1 . 1 1 . 1 . 1 1 . 1 . 1 1 . .', '. 1 1 . 1 . 1 1 . 1 . 1 . . . .', '1 1 . 1 1 . 1 . . 1 1 . 1 . 1 .', '1 . 1 1 . 1 1 . . . . . . . . .'] },
      { instrument: 'chimes', octave: 5, volume: 0.19, bars: ['. . . . . . . .', '. . . . . . . .', '. . . . . . . .', '. . . . . 3 - -'] },
    ],
  },
  // Les ailes tournent sur trois temps, et la vielle à roue tient son bourdon.
  mill: {
    tempo: 112, beats: 6, lead: 'hurdyGurdy',
    chords: [
      'G', 'C', 'G', 'D', 'Em', 'C', 'D', 'G',
      'G', 'F', 'C', 'G', 'G', 'F', 'D', 'G',
    ],
    melody: [
      'G4 - B4 D5 - B4', 'C5 - E5 G5 - E5', 'D5 - B4 G4 - B4', 'A4 - - - . .',
      'B4 - E5 G5 - E5', 'E5 - C5 G4 - C5', 'D5 - C5 A4 - F#4', 'G4 - - - - .',
      'D5 - G5 B5 - A5', 'A5 - F5 C5 - F5', 'G5 - E5 C5 - E5', 'D5 - - B4 - -',
      'B4 - D5 B4 A4 G4', 'A4 - C5 F5 - A4', 'F#4 - A4 D5 - C5', 'B4 - - G4 - .',
    ],
    parts: [
      { instrument: 'organ', octave: 2, volume: 0.29, bars: ['1 - - - - -'] },
      { instrument: 'organ', octave: 3, volume: 0.19, bars: ['3 - - - - -'] },
      { instrument: 'guitar', octave: 3, volume: 0.34, bars: ['1 2 3 4 3 2'] },
      { instrument: 'wood', octave: 4, volume: 0.1, bars: ['1 . . 1 . .'] },
    ],
  },
  // Un air de théâtre sur la pointe des pieds, clarinette et cordes pincées.
  stage: {
    tempo: 92, beats: 8, lead: 'clarinet',
    chords: [
      'Gm', 'Gm', 'D7', 'D7', 'Gm', 'Cm', 'D7', 'Gm',
      'Bb', 'F', 'Gm', 'D', 'Eb', 'Bb', 'D7', 'Gm',
    ],
    melody: [
      'G4 . Bb4 . D5 . Bb4 .', 'G5 . . F#5 G5 . D5 .', 'F#5 . D5 . A4 . D5 .', 'C5 . . C#5 D5 . . .',
      'G4 . Bb4 . D5 . G5 .', 'Eb5 . C5 . G4 . C5 .', 'A4 . C5 . F#4 . A4 .', 'G4 . . . G5 . . .',
      'D5 - F5 - D5 - C5 Bb4', 'A4 . C5 . F5 . . .', 'Bb4 - D5 - G5 - - .', 'F#5 . . . D5 . . .',
      'G5 - Eb5 - Bb4 - Eb5 -', 'F5 - D5 - Bb4 - - .', 'C5 . A4 . F#4 . D5 .', 'G4 . . . . . . .',
    ],
    parts: [
      { instrument: 'pizzicato', octave: 2, volume: 0.5, bars: ['1 . . . 3 . . .'] },
      { instrument: 'pizzicato', octave: 4, volume: 0.25, bars: ['. . x . . . x .', '. . x . . x . .'] },
      { instrument: 'brush', octave: 4, volume: 0.23, bars: ['. . . . 1 . . .', '. . . . 1 . 1 1'] },
    ],
  },
  // Une émission de fin de soirée : piano électrique, batterie feutrée, tout doucement en retard.
  radio: {
    tempo: 72, beats: 8, swing: 0.28, lead: 'vibraphone',
    chords: [
      'Ebmaj7', 'Cm7', 'Fm7', 'Bb7', 'Ebmaj7', 'Cm7', 'Fm7', 'Bb7',
      'Abmaj7', 'Gm7', 'Fm7', 'Bb7', 'Ebmaj7', 'Cm7', 'Fm7', 'Bb7',
    ],
    melody: [
      '. . D5 Eb5 G5 - - .', '. . . Eb5 C5 - - .', '. . C5 Eb5 Ab4 - - .', '. . . . F5 - D5 -',
      '. . D5 Eb5 Bb4 - - .', '. . G4 Bb4 C5 - Eb5 -', 'Ab5 - - G5 F5 - Eb5 -', 'D5 - - - - - . .',
      'C5 - - Eb5 G5 - - .', 'F5 - - D5 Bb4 - - .', 'Ab4 - - C5 Eb5 - - .', 'D5 - - - - . . .',
      'G5 - Bb5 - G5 - F5 Eb5', 'Eb5 - - - C5 - - .', '. . C5 Eb5 F5 - - .', 'D5 - - - Bb4 - - .',
    ],
    parts: [
      { instrument: 'electricPiano', octave: 3, volume: 0.16, bars: ['x - - . . x - -', 'x - - - - . . .'] },
      { instrument: 'bass', octave: 2, volume: 0.38, bars: ['1 - - . . 1 - .'] },
      { instrument: 'drum', octave: 2, volume: 0.14, bars: ['1 . . . . 1 . .'] },
      { instrument: 'brush', octave: 4, volume: 0.3, bars: ['. . 1 . . . 1 .'] },
      { instrument: 'tick', octave: 4, volume: 0.1, bars: ['1 1 1 1 1 1 1 1'] },
    ],
  },
  // Une guitare au bord du champ, et un grillon.
  field: {
    tempo: 68, beats: 8, lead: 'guitar',
    chords: [
      'F', 'C', 'Dm', 'Am', 'Bb', 'F', 'Gm', 'C',
      'Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'C', 'F',
    ],
    melody: [
      'A4 - C5 - F5 - C5 -', 'E5 - - - C5 - G4 -', 'F4 - A4 - D5 - - .', 'C5 - E5 - A4 - - .',
      'D5 - F5 - Bb4 - D5 -', 'C5 - A4 - F5 - - .', 'D5 - Bb4 - G4 - Bb4 -', 'C5 - - - G4 - - .',
      'D5 - F5 - A5 - - .', 'F5 - D5 - Bb4 - - .', 'A4 - C5 - F5 - A4 -', 'G4 - - - C5 - - .',
      'F5 - E5 - D5 - A4 -', 'Bb4 - D5 - F5 - D5 -', 'E5 - C5 - G5 - E5 -', 'A5 - C6 - A5 - G5 F5',
    ],
    parts: [
      { instrument: 'strings', octave: 3, volume: 0.21, bars: ['x - - - - - - -'] },
      { instrument: 'guitar', octave: 2, volume: 0.29, bars: ['1 . 3 . 5 . 3 .', '1 . 3 . 6 . 3 .'] },
      { instrument: 'cricket', octave: 4, volume: 0.1, bars: ['. . . . . . . . . . . . . . . .', '. . . . . . . . 1 1 1 . 1 1 1 .'] },
    ],
  },
  // Un clavecin et un orgue : l’heure est sérieuse, mais la fin est claire.
  academy: {
    tempo: 64, beats: 8, lead: 'organ',
    chords: [
      'Cm', 'Ab', 'Eb', 'Bb', 'Cm', 'Fm', 'G', 'Cm',
      'Ab', 'Bb', 'Eb', 'Cm', 'Fm', 'G7', 'Cm', 'C',
    ],
    melody: [
      'G4 - - - C5 - - -', 'C5 - - - Ab4 - - .', 'Bb4 - - - Eb5 - - -', 'D5 - - - Bb4 - - .',
      'Eb5 - - - G5 - - -', 'F5 - - - C5 - - .', 'D5 - - - B4 - - -', 'C5 - - - - - . .',
      'C5 - - - Ab4 - - .', 'D5 - - - F5 - - .', 'G5 - Bb5 - G5 - F5 Eb5', 'Eb5 - - - C5 - - .',
      'Ab4 - C5 - F5 - Ab5 -', 'G5 - F5 - D5 - B4 -', 'C5 - - - G4 - - .', 'E5 - - - - - . .',
    ],
    parts: [
      { instrument: 'bass', octave: 2, volume: 0.34, bars: ['1 - - - - - - -'] },
      { instrument: 'harpsichord', octave: 3, volume: 0.38, bars: ['1 3 2 3 4 3 2 3 1 3 2 3 4 3 2 3'] },
    ],
  },
  // Le village dort : des notes longues, sans rythme.
  night: {
    tempo: 54, beats: 8, lead: 'vibraphone',
    chords: [
      'Fmaj7', 'Em7', 'Dm7', 'Cmaj7', 'Fmaj7', 'Em7', 'Dm7', 'Cmaj7',
      'Am7', 'Em7', 'Fmaj7', 'Cmaj7', 'Dm7', 'Am7', 'Fmaj7', 'G',
    ],
    melody: [
      'A4 - - - E5 - C5 -', 'B4 - - - G4 - - .', 'F4 - A4 - D5 - C5 A4', 'G4 - - - E4 - - .',
      'C5 - - - A4 - E5 -', 'D5 - - - B4 - - .', 'A4 - F4 - C5 - A4 -', 'E4 - - - - - . .',
      'C5 - - - E5 - - .', 'G5 - - - D5 - - .', 'A4 - - - C5 - - .', 'E5 - G5 - E5 - D5 C5',
      'F5 - - - - - . .', 'C5 - - - A4 - - .', 'A4 - - - - - . .', 'B4 - - - - - . .',
    ],
    parts: [
      { instrument: 'strings', octave: 3, volume: 0.27, bars: ['x - - - - - - -'] },
      { instrument: 'bass', octave: 2, volume: 0.24, bars: ['1 - - - - - - -'] },
      { instrument: 'cricket', octave: 4, volume: 0.08, bars: ['. . . . . . . . . . . . . . . .', '. . . . 1 1 1 . . . . . . . . .', '. . . . . . . . . . . . . . . .', '. . . . . . . . . . 1 1 1 . . .'] },
    ],
  },
}
