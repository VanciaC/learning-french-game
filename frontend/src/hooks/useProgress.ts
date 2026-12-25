import { useEffect, useState } from 'react'
import { fetchProgress } from '../api/progress'
import type { ThemeProgress } from '../types/Progress'
import { COURSE_CODE } from '../village/course'

/** Le carnet : où la joueuse en est, thème par thème. */
export function useProgress() {
  const [themes, setThemes] = useState<ThemeProgress[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchProgress(COURSE_CODE).then(setThemes).catch(() => setError('Impossible d’ouvrir ton carnet, recharge la page'))
  }, [])

  return { themes, error }
}
