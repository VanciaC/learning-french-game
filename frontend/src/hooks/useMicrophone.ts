import { useEffect, useRef, useState } from 'react'

/** Au-delà, l'enregistrement s'arrête tout seul. */
const LIMIT = 3 * 60 * 1000

type Status = 'ready' | 'recording' | 'refused'

/** Enregistre la voix dans le navigateur. Rien n'est envoyé : le son disparaît quand on quitte la question. */
export function useMicrophone() {
  const recorder = useRef<MediaRecorder | null>(null)
  const isGone = useRef(false)
  const [status, setStatus] = useState<Status>('ready')
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    isGone.current = false

    return () => {
      isGone.current = true
      stop()
    }
  }, [])

  // Un son gardé dans la page prend de la mémoire tant qu'on ne le rend pas.
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url)
  }, [url])

  function stop() {
    if (recorder.current?.state === 'recording') recorder.current.stop()
  }

  async function start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const turnOff = () => stream.getTracks().forEach((track) => track.stop())
      if (isGone.current) return turnOff()

      const chunks: Blob[] = []
      const current = new MediaRecorder(stream)
      const timer = setTimeout(stop, LIMIT)

      current.ondataavailable = ({ data }) => chunks.push(data)
      current.onstop = () => {
        clearTimeout(timer)
        turnOff()
        if (isGone.current) return

        setUrl(URL.createObjectURL(new Blob(chunks, { type: current.mimeType })))
        setStatus('ready')
      }

      recorder.current = current
      current.start()
      setUrl(null)
      setStatus('recording')
    } catch {
      setStatus('refused')
    }
  }

  return { status, url, start, stop }
}
