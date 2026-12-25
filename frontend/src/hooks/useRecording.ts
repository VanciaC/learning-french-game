import { useEffect, useRef, useState } from 'react'

const FOLDER = '/recordings'

export type RecordingPlayer = ReturnType<typeof useRecording>

/** Lit un enregistrement, avec pause, reprise, retour en arrière et vitesse. */
export function useRecording(file?: string | null) {
  const audio = useRef<HTMLAudioElement | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)
  /** Combien de fois l'enregistrement est allé jusqu'au bout. */
  const [timesHeard, setTimesHeard] = useState(0)

  useEffect(() => {
    if (!file) return

    const player = new Audio(`${FOLDER}/${file}`)
    player.preload = 'metadata'
    audio.current = player

    // C'est le lecteur qui dit où il en est : on ne le devine jamais à sa place.
    player.onplay = () => setIsPlaying(true)
    player.onpause = () => setIsPlaying(false)
    player.ontimeupdate = () => setPosition(player.currentTime)
    player.onloadedmetadata = () => setDuration(player.duration)
    player.onended = () => setTimesHeard((times) => times + 1)
    player.onerror = () => setHasFailed(true)

    return () => {
      player.onpause = null
      player.onerror = null
      player.pause()
    }
  }, [file])

  function play(rate = 1) {
    const player = audio.current
    if (!player) return

    // Ralentir ne rend pas la voix plus grave : le navigateur garde la hauteur.
    player.playbackRate = rate
    player.play().catch(() => setIsPlaying(false))
  }

  function moveTo(seconds: number) {
    if (!audio.current) return

    audio.current.currentTime = Math.max(0, seconds)
    setPosition(audio.current.currentTime)
  }

  return { isPlaying, canPlay: Boolean(file) && !hasFailed, position, duration, timesHeard, play, pause: () => audio.current?.pause(), moveTo }
}
