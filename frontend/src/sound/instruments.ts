/** Un instrument qui chante une note. */
type Tone = {
  kind: 'tone'
  /** La force de chaque harmonique : c'est ce dosage qui fait reconnaître une flûte d'un accordéon. */
  harmonics: number[]
  /** En secondes : une corde pincée répond tout de suite, une flûte prend son souffle. */
  attack: number
  /** Ce qui reste du son à la fin de la note, de 0 à 1 : presque rien pour une corde pincée. */
  sustain: number
  /** En secondes : le temps de s'éteindre après la note. */
  release: number
  /** Pour doser les instruments entre eux : à volume égal, un accordéon couvre une harpe. */
  gain: number
  /** Deux voix à peine désaccordées (en centièmes de demi-ton) : le tremblement de l'accordéon musette. */
  detune?: number
}

/** Un bruit bref, sans note : un tic, un coup de balai. */
type Noise = {
  kind: 'noise'
  /** En hertz : grave comme un bois, aigu comme un grillon. */
  frequency: number
  /** Plus c'est grand, plus le bruit ressemble à une note. */
  focus: number
  release: number
  gain: number
}

export type Instrument = Tone | Noise

export const INSTRUMENTS = {
  musicBox: { kind: 'tone', harmonics: [1, 0, -0.11, 0, 0.04], attack: 0.015, sustain: 0.3, release: 0.08, gain: 1 },
  soft: { kind: 'tone', harmonics: [1], attack: 0.015, sustain: 0.3, release: 0.08, gain: 1 },
  chimes: { kind: 'tone', harmonics: [1, 0, 0.1, 0.35, 0, 0, 0, 0.08], attack: 0.004, sustain: 0.25, release: 0.7, gain: 0.8 },
  celesta: { kind: 'tone', harmonics: [1, 0.12, 0, 0.28, 0, 0, 0, 0.04], attack: 0.005, sustain: 0.22, release: 0.9, gain: 0.95 },
  vibraphone: { kind: 'tone', harmonics: [1, 0, 0, 0.2], attack: 0.008, sustain: 0.4, release: 0.5, gain: 0.9 },
  marimba: { kind: 'tone', harmonics: [1, 0, 0, 0.3, 0, 0, 0, 0, 0, 0.06], attack: 0.004, sustain: 0.06, release: 0.12, gain: 1.6 },
  harp: { kind: 'tone', harmonics: [1, 0.45, 0.2, 0.1, 0.05], attack: 0.005, sustain: 0.2, release: 0.5, gain: 0.8 },
  guitar: { kind: 'tone', harmonics: [1, 0.65, 0.45, 0.25, 0.18, 0.12, 0.06], attack: 0.005, sustain: 0.15, release: 0.25, gain: 1 },
  pizzicato: { kind: 'tone', harmonics: [1, 0.5, 0.25, 0.12], attack: 0.004, sustain: 0.04, release: 0.06, gain: 1 },
  harpsichord: { kind: 'tone', harmonics: [0.7, 0.8, 0.7, 0.55, 0.45, 0.35, 0.25, 0.2], attack: 0.003, sustain: 0.18, release: 0.15, gain: 0.6 },
  electricPiano: { kind: 'tone', harmonics: [1, 0.25, 0, 0.08, 0, 0, 0.05], attack: 0.01, sustain: 0.4, release: 0.25, gain: 0.9 },
  flute: { kind: 'tone', harmonics: [1, 0.18, 0.06], attack: 0.07, sustain: 0.85, release: 0.15, gain: 0.5 },
  clarinet: { kind: 'tone', harmonics: [1, 0.04, 0.5, 0.04, 0.22, 0, 0.08], attack: 0.03, sustain: 0.75, release: 0.07, gain: 0.6 },
  accordion: { kind: 'tone', harmonics: [1, 0.6, 0.5, 0.3, 0.25, 0.15, 0.1], attack: 0.045, sustain: 0.85, release: 0.07, gain: 0.4, detune: 9 },
  hurdyGurdy: { kind: 'tone', harmonics: [0.8, 0.7, 0.55, 0.4, 0.3, 0.2, 0.15], attack: 0.05, sustain: 0.9, release: 0.08, gain: 0.42, detune: 5 },
  barrelOrgan: { kind: 'tone', harmonics: [1, 0.55, 0.1, 0.3], attack: 0.02, sustain: 0.8, release: 0.05, gain: 0.55, detune: 4 },
  organ: { kind: 'tone', harmonics: [1, 0.5, 0.15, 0.25, 0, 0, 0, 0.1], attack: 0.12, sustain: 0.9, release: 0.35, gain: 0.5 },
  strings: { kind: 'tone', harmonics: [1, 0.3, 0.15, 0.08], attack: 0.5, sustain: 0.8, release: 0.6, gain: 0.5, detune: 7 },
  bass: { kind: 'tone', harmonics: [1, 0.25, -0.11, 0, 0.04], attack: 0.015, sustain: 0.3, release: 0.08, gain: 1 },
  drum: { kind: 'tone', harmonics: [1], attack: 0.004, sustain: 0.02, release: 0.05, gain: 1.4 },
  tick: { kind: 'noise', frequency: 3600, focus: 3, release: 0.03, gain: 1 },
  wood: { kind: 'noise', frequency: 1100, focus: 12, release: 0.05, gain: 2.5 },
  brush: { kind: 'noise', frequency: 2600, focus: 0.6, release: 0.13, gain: 0.6 },
  cricket: { kind: 'noise', frequency: 4300, focus: 25, release: 0.04, gain: 2.5 },
} satisfies Record<string, Instrument>

export type InstrumentId = keyof typeof INSTRUMENTS
