import { useEffect, useState } from 'react'
import { fetchTutorial } from '../api/tutorial'
import type { TutorialProgress } from '../types/Tutorial'

/** Le tutoriel aide, mais on joue très bien sans lui : s'il ne charge pas, on ne montre pas d'erreur. */
export function useTutorial(): TutorialProgress | null {
  const [progress, setProgress] = useState<TutorialProgress | null>(null)

  useEffect(() => {
    fetchTutorial()
      .then((data) => setProgress(data))
      .catch(() => setProgress(null))
  }, [])

  return progress
}
