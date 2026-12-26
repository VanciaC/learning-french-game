import { createContext, useContext, useEffect } from 'react'
import type { EffectId } from './effects'
import type { Note, Score } from './score'
import type { Song, Volumes } from './SoundBox'
import type { TuneId } from './tunes'

export type SoundContextValue = {
  volumes: Volumes
  setVolumes: (volumes: Volumes) => void
  playEffect: (id: EffectId, transpose?: number) => void
  playNotes: (notes: Note[]) => void
  playTune: (id: TuneId | null) => void
  /** null tant que le son n'est pas prêt : le jeu doit pouvoir s'en passer. */
  startSong: (score: Score) => Song | null
  setQuiet: (isQuiet: boolean) => void
}

const nothing = () => {}

/** Sans SoundProvider, le jeu est muet mais marche : c'est le cas dans les tests des composants. */
export const SILENCE: SoundContextValue = {
  volumes: { music: 0, effects: 0, voices: 1 },
  setVolumes: nothing,
  playEffect: nothing,
  playNotes: nothing,
  playTune: nothing,
  startSong: () => null,
  setQuiet: nothing,
}

export const SoundContext = createContext<SoundContextValue>(SILENCE)

export function useSound(): SoundContextValue {
  return useContext(SoundContext)
}

/** L'air de la page. Il continue si la page suivante demande le même. */
export function useMusic(id: TuneId | null): void {
  const { playTune } = useSound()

  useEffect(() => playTune(id), [id, playTune])
}

/** Baisse la musique tant que quelqu'un parle, et la remonte ensuite, même si on quitte la page. */
export function useQuietMusic(isListening: boolean): void {
  const { setQuiet } = useSound()

  useEffect(() => {
    setQuiet(isListening)
    return () => setQuiet(false)
  }, [isListening, setQuiet])
}
