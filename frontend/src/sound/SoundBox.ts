import { EFFECTS, type EffectId } from './effects'
import { INSTRUMENTS, type Instrument, type InstrumentId } from './instruments'
import { getFrequency } from './notes'
import { writeScore, type Note, type Score } from './score'
import { TUNES, type TuneId } from './tunes'

export type Volumes = {
  music: number
  effects: number
  /** Les voix de la radio. Elles ne passent pas par la boîte à musique, mais se règlent au même endroit. */
  voices: number
}

/** Un accompagnement en train de jouer. */
export type Song = {
  /** Le temps entendu par la joueuse, en secondes depuis la première note. */
  getTime: () => number
  stop: () => void
}

/** Le temps de tout préparer avant la première note. */
const HEAD_START = 0.1
/** On prépare les notes un peu en avance : la musique ne hoquette pas si la page travaille. */
const LOOKAHEAD = 0.4
const TICK_MS = 120
const FADE = 0.4
/** Tous les instruments ensemble ne doivent pas dépasser 1, même au volume maximum : au-delà, ça grésille. */
const MUSIC_LEVEL = 0.8
/** Ce qui reste de la musique pendant une émission : on la devine, mais on ne perd pas un mot. */
const QUIET_LEVEL = 0.15
/** En secondes. La musique s'efface vite devant une voix, et revient sans se presser. */
const QUIET_FADE = { down: 0.25, up: 0.8 }
/** La durée du bruit enregistré d'avance, en secondes. */
const NOISE_DURATION = 1

/**
 * La boîte à musique du jeu. Elle cache toute l'API Web Audio : le reste du code demande seulement
 * un air ou un bruitage.
 */
export class SoundBox {
  private readonly context = new AudioContext()
  private readonly music = this.context.createGain()
  private readonly effects = this.context.createGain()
  private volumes: Volumes = { music: 0, effects: 0, voices: 1 }
  private isQuiet = false
  private tuneId: TuneId | null = null
  private timer: ReturnType<typeof setInterval> | undefined
  private bus: GainNode | null = null
  private readonly noise = this.recordNoise()
  /** Le timbre de chaque instrument, préparé une seule fois. */
  private readonly timbres = new Map<InstrumentId, PeriodicWave>()

  constructor() {
    // Un filtre adoucit les aigus, comme une petite enceinte de console.
    const filter = new BiquadFilterNode(this.context, { type: 'lowpass', frequency: 5000 })
    this.music.connect(filter).connect(this.context.destination)
    this.effects.connect(this.context.destination)
  }

  /** Le navigateur refuse tout son avant un premier geste de la joueuse. */
  wake(): void {
    if (this.context.state === 'suspended') void this.context.resume()
  }

  /** Onglet caché : tout s'arrête, même l'horloge du son. Un air reprend donc exactement où il en était. */
  sleep(): void {
    void this.context.suspend()
  }

  setVolumes(volumes: Volumes): void {
    this.volumes = volumes
    this.applyVolumes()
  }

  /** Baisse la musique le temps d'écouter quelqu'un, puis la remonte. */
  setQuiet(isQuiet: boolean): void {
    if (isQuiet === this.isQuiet) return

    this.isQuiet = isQuiet
    this.applyVolumes(isQuiet ? QUIET_FADE.down : QUIET_FADE.up)
  }

  playTune(id: TuneId | null): void {
    if (id === this.tuneId) return

    this.stopTune()
    this.tuneId = id
    if (id) this.loop(writeScore(TUNES[id]))
  }

  /** transpose décale le bruitage, en demi-tons : chaque habitant a ainsi sa voix. */
  playEffect(id: EffectId, transpose = 0): void {
    this.playNotes(EFFECTS[id].map((note) => ({ ...note, pitch: note.pitch + transpose })))
  }

  /** Joue quelques notes tout de suite. */
  playNotes(notes: Note[]): void {
    if (this.context.state !== 'running') return

    notes.forEach((note) => this.playNote(note, this.context.currentTime + note.start, this.effects))
  }

  /**
   * Joue une seule fois un accompagnement, à la place de l'air du lieu, qui revient ensuite.
   * Un jeu de rythme se règle sur getTime : c'est l'horloge du son, elle ne dérive pas comme celle des images.
   */
  startSong({ notes }: Score): Song {
    const tuneId = this.tuneId
    this.stopTune()

    const bus = new GainNode(this.context)
    bus.connect(this.music)
    const origin = this.context.currentTime + HEAD_START
    notes.forEach((note) => this.playNote(note, origin + note.start, bus))

    return {
      // Le son sort des enceintes un peu après avoir été calculé.
      getTime: () => Math.max(0, this.context.currentTime - (this.context.outputLatency || 0) - origin),
      stop: () => {
        this.fadeOut(bus)
        if (!this.tuneId) this.playTune(tuneId)
      },
    }
  }

  close(): void {
    this.stopTune()
    void this.context.close()
  }

  private loop({ notes, duration }: Score): void {
    const bus = new GainNode(this.context)
    bus.connect(this.music)
    this.bus = bus

    let next = 0
    let origin = this.context.currentTime + 0.1

    this.timer = setInterval(() => {
      // Un onglet en veille prend du retard : on repart de maintenant, sans tout rejouer d'un coup.
      if (origin + notes[next].start < this.context.currentTime) origin = this.context.currentTime - notes[next].start

      while (origin + notes[next].start < this.context.currentTime + LOOKAHEAD) {
        this.playNote(notes[next], origin + notes[next].start, bus)
        next++
        if (next === notes.length) {
          next = 0
          origin += duration
        }
      }
    }, TICK_MS)
  }

  private stopTune(): void {
    clearInterval(this.timer)
    this.tuneId = null
    if (this.bus) this.fadeOut(this.bus)
    this.bus = null
  }

  private fadeOut(bus: GainNode): void {
    bus.gain.setTargetAtTime(0, this.context.currentTime, FADE / 3)
  }

  private applyVolumes(musicFade = 0.05): void {
    const now = this.context.currentTime
    const music = this.volumes.music * MUSIC_LEVEL * (this.isQuiet ? QUIET_LEVEL : 1)
    this.music.gain.setTargetAtTime(music, now, musicFade)
    this.effects.gain.setTargetAtTime(this.volumes.effects, now, 0.05)
  }

  /** Une note naît, tient ou s'éteint, puis disparaît : l'instrument dit à quelle vitesse. */
  private playNote({ pitch, duration, volume, instrument: id }: Note, at: number, output: AudioNode): void {
    const instrument: Instrument = INSTRUMENTS[id]
    const envelope = new GainNode(this.context, { gain: 0 })
    envelope.connect(output)
    const peak = volume * instrument.gain

    if (instrument.kind === 'noise') {
      const end = at + instrument.release
      envelope.gain.setValueAtTime(peak, at)
      envelope.gain.exponentialRampToValueAtTime(peak * 0.01, end)
      this.hit(instrument, envelope, at, end)
      return
    }

    const { attack, sustain, release, detune } = instrument
    const top = at + Math.min(attack, duration / 2)
    const end = at + duration
    envelope.gain.setValueAtTime(0, at)
    envelope.gain.linearRampToValueAtTime(peak, top)
    envelope.gain.exponentialRampToValueAtTime(peak * sustain, end)
    envelope.gain.linearRampToValueAtTime(0, end + release)

    const voices = detune ? [-detune, detune] : [0]
    voices.forEach((cents) => {
      const oscillator = new OscillatorNode(this.context, {
        periodicWave: this.getTimbre(id, instrument.harmonics),
        frequency: getFrequency(pitch),
        detune: cents,
      })
      oscillator.connect(envelope)
      oscillator.start(at)
      oscillator.stop(end + release)
    })
  }

  private hit({ frequency, focus }: { frequency: number; focus: number }, output: AudioNode, at: number, end: number): void {
    const source = new AudioBufferSourceNode(this.context, { buffer: this.noise })
    const filter = new BiquadFilterNode(this.context, { type: 'bandpass', frequency, Q: focus })
    source.connect(filter).connect(output)
    source.start(at)
    source.stop(end)
  }

  private getTimbre(id: InstrumentId, harmonics: number[]): PeriodicWave {
    const known = this.timbres.get(id)
    if (known) return known

    // La première case est un décalage constant, qu'on n'entend pas : le navigateur l'attend quand même.
    const timbre = new PeriodicWave(this.context, { imag: [0, ...harmonics], real: [0, ...harmonics.map(() => 0)] })
    this.timbres.set(id, timbre)

    return timbre
  }

  private recordNoise(): AudioBuffer {
    const { sampleRate } = this.context
    const buffer = new AudioBuffer({ length: NOISE_DURATION * sampleRate, sampleRate })
    const samples = buffer.getChannelData(0)
    samples.forEach((_, index) => {
      samples[index] = Math.random() * 2 - 1
    })

    return buffer
  }
}
