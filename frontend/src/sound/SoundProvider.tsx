import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '../auth/AuthContext'
import type { EffectId } from './effects'
import type { Note, Score } from './score'
import { SoundBox, type Volumes } from './SoundBox'
import { SoundContext } from './SoundContext'
import type { TuneId } from './tunes'
import { loadVolumes, saveVolumes } from './volumes'

export function SoundProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const playerId = user?.id ?? null
  const [settings, setSettings] = useState(() => ({ playerId, volumes: loadVolumes(playerId) }))
  // Une autre joueuse, ou plus personne : on change de réglages avant même d'afficher la page.
  if (settings.playerId !== playerId) setSettings({ playerId, volumes: loadVolumes(playerId) })
  const { volumes } = settings

  const box = useRef<SoundBox | null>(null)
  /** Ce qui est demandé avant le premier geste, quand la boîte n'existe pas encore. */
  const wanted = useRef<{ tune: TuneId | null; volumes: Volumes; isQuiet: boolean }>({ tune: null, volumes, isQuiet: false })

  // La boîte se crée au premier geste : avant, le navigateur interdit le son.
  useEffect(() => {
    function wake() {
      if (!box.current) {
        box.current = new SoundBox()
        box.current.setVolumes(wanted.current.volumes)
        box.current.setQuiet(wanted.current.isQuiet)
        box.current.playTune(wanted.current.tune)
      }
      box.current.wake()
    }

    function click({ target }: MouseEvent) {
      if (target instanceof Element && target.closest('button, a')) box.current?.playEffect('click')
    }

    function pause() {
      if (document.hidden) box.current?.sleep()
      else box.current?.wake()
    }

    document.addEventListener('visibilitychange', pause)
    document.addEventListener('pointerdown', wake)
    document.addEventListener('keydown', wake)
    document.addEventListener('click', click)

    return () => {
      document.removeEventListener('visibilitychange', pause)
      document.removeEventListener('pointerdown', wake)
      document.removeEventListener('keydown', wake)
      document.removeEventListener('click', click)
      box.current?.close()
      box.current = null
    }
  }, [])

  useEffect(() => {
    wanted.current.volumes = volumes
    box.current?.setVolumes(volumes)
  }, [volumes])

  // Ces fonctions ne changent jamais : les pages peuvent s'en servir dans leurs effets sans relancer l'air.
  const playTune = useCallback((id: TuneId | null) => {
    wanted.current.tune = id
    box.current?.playTune(id)
  }, [])
  const playEffect = useCallback((id: EffectId, transpose?: number) => box.current?.playEffect(id, transpose), [])
  const playNotes = useCallback((notes: Note[]) => box.current?.playNotes(notes), [])
  const startSong = useCallback((score: Score) => box.current?.startSong(score) ?? null, [])
  const setQuiet = useCallback((isQuiet: boolean) => {
    wanted.current.isQuiet = isQuiet
    box.current?.setQuiet(isQuiet)
  }, [])

  const value = useMemo(() => {
    function changeVolumes(next: Volumes) {
      setSettings({ playerId, volumes: next })
      if (playerId !== null) saveVolumes(playerId, next)
    }

    return { volumes, setVolumes: changeVolumes, playTune, playEffect, playNotes, startSong, setQuiet }
  }, [playerId, volumes, playTune, playEffect, playNotes, startSong, setQuiet])

  return <SoundContext value={value}>{children}</SoundContext>
}
