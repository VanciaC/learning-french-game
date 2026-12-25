import { EFFECTS, type EffectId } from './effects'
import { getFrequency } from './notes'
import { writeScore, type Note, type Score } from './score'
import { TUNES, type TuneId } from './tunes'

export type Volumes = { music: number; effects: number }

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
const ATTACK = 0.015

/**
 * La boîte à musique du jeu. Elle cache toute l'API Web Audio : le reste du code demande seulement
 * un air ou un bruitage.
 */
export class SoundBox {
  private readonly context = new AudioContext()
  private readonly music = this.context.createGain()
  private readonly effects = this.context.createGain()
  private volumes: Volumes = { music: 0, effects: 0 }
  private isQuiet = false
  private tuneId: TuneId | null = null
  private timer: ReturnType<typeof setInterval> | undefined
  private bus: GainNode | null = null

  constructor() {
    // Un filtre adoucit les aigus, comme une petite enceinte de console.
    const filter = new BiquadFilterNode(this.context, { type: 'lowpass', frequency: 2400 })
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

  /** Coupe la musique le temps d'écouter quelqu'un. */
  setQuiet(isQuiet: boolean): void {
    this.isQuiet = isQuiet
    this.applyVolumes()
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

  private applyVolumes(): void {
    const now = this.context.currentTime
    this.music.gain.setTargetAtTime(this.isQuiet ? 0 : this.volumes.music, now, 0.05)
    this.effects.gain.setTargetAtTime(this.volumes.effects, now, 0.05)
  }

  /** Une note monte vite, puis s'éteint doucement, comme une boîte à musique. */
  private playNote({ pitch, duration, volume, wave }: Note, at: number, output: AudioNode): void {
    const oscillator = new OscillatorNode(this.context, { type: wave, frequency: getFrequency(pitch) })
    const envelope = new GainNode(this.context, { gain: 0 })
    const end = at + duration

    envelope.gain.setValueAtTime(0, at)
    envelope.gain.linearRampToValueAtTime(volume, at + ATTACK)
    envelope.gain.exponentialRampToValueAtTime(volume * 0.3, end)
    envelope.gain.linearRampToValueAtTime(0, end + 0.08)

    oscillator.connect(envelope).connect(output)
    oscillator.start(at)
    oscillator.stop(end + 0.1)
  }
}
