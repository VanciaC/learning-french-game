import { useEffect, useState } from 'react'

const LETTERS_PER_TICK = 2
const TICK_MS = 34

function prefersStillText(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Fait apparaître un texte peu à peu, comme si quelqu'un le disait. */
export function useTypewriter(text: string) {
  const [typed, setTyped] = useState({ text, length: 0 })

  // Un nouveau texte repart du début. React permet cette mise à jour pendant le rendu : il recommence aussitôt.
  if (typed.text !== text) setTyped({ text, length: 0 })

  const length = prefersStillText() ? text.length : typed.length
  const isTalking = length < text.length

  useEffect(() => {
    if (!isTalking) return

    const timer = setTimeout(() => setTyped({ text, length: length + LETTERS_PER_TICK }), TICK_MS)
    return () => clearTimeout(timer)
  }, [text, length, isTalking])

  return {
    said: text.slice(0, length),
    unsaid: text.slice(length),
    isTalking,
    finish: () => setTyped({ text, length: text.length }),
  }
}
