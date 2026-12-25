import { useEffect, useRef, useState } from 'react'
import { splitSentences, type Turn } from '../exercises/transcript'

const synth = () => window.speechSynthesis as SpeechSynthesis | undefined

/** Les voix françaises de l'appareil, celles de France en premier. */
function findFrenchVoices(): SpeechSynthesisVoice[] {
  const isFromFrance = ({ lang }: SpeechSynthesisVoice) => Number(/^fr[-_]FR/i.test(lang))

  return (synth()?.getVoices() ?? [])
    .filter(({ lang }) => lang.toLowerCase().startsWith('fr'))
    .sort((a, b) => isFromFrance(b) - isFromFrance(a))
}

/** Une hauteur par personne : on les distingue même s'il n'y a qu'une voix sur l'appareil. */
const PITCHES = [1.1, 0.8, 1.3]

/** Fait lire un dialogue par la voix du navigateur, sans service extérieur ni fichier son. */
export function useSpeech(turns: Turn[]) {
  const [voices, setVoices] = useState(findFrenchVoices)
  const [isPlaying, setIsPlaying] = useState(false)
  const queue = useRef<SpeechSynthesisUtterance[]>([])

  // Chrome charge ses voix après la page, et prévient quand elles sont là.
  useEffect(() => {
    const refresh = () => setVoices(findFrenchVoices())
    synth()?.addEventListener?.('voiceschanged', refresh)

    return () => {
      synth()?.removeEventListener?.('voiceschanged', refresh)
      synth()?.cancel()
    }
  }, [])

  function stop() {
    queue.current = []
    synth()?.cancel()
    setIsPlaying(false)
  }

  function play(rate: number) {
    stop()

    const speakers = [...new Set(turns.map(({ speaker }) => speaker))]
    const utterances = turns.flatMap(({ speaker, text }) => {
      const index = speakers.indexOf(speaker)

      return splitSentences(text).map((sentence) => {
        const utterance = new SpeechSynthesisUtterance(sentence)
        utterance.voice = voices[index % voices.length]
        utterance.lang = utterance.voice.lang
        utterance.pitch = PITCHES[index % PITCHES.length]
        utterance.rate = rate
        return utterance
      })
    })

    const last = utterances[utterances.length - 1]
    // Une ancienne lecture qu'on vient de couper peut encore prévenir de sa fin : on ne l'écoute plus.
    last.onend = () => {
      if (queue.current.includes(last)) setIsPlaying(false)
    }

    queue.current = utterances
    utterances.forEach((utterance) => synth()?.speak(utterance))
    setIsPlaying(true)
  }

  return { canSpeak: voices.length > 0, isPlaying, play, stop }
}
