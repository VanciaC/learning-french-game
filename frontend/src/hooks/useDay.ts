import { useEffect, useState } from 'react'
import { endDay, fetchDay } from '../api/day'
import type { Day } from '../types/Day'
import { COURSE_CODE } from '../village/course'

/** null tant qu'on ne sait pas : on ne montre ni la nuit ni la tournée au hasard. */
export function useDay() {
  const [day, setDay] = useState<Day | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Sans cette réponse, on joue de jour : rien d'autre n'est bloqué.
    fetchDay(COURSE_CODE).then(setDay).catch(() => setDay(null))
  }, [])

  async function end() {
    setError(null)

    try {
      setDay(await endDay(COURSE_CODE))
    } catch {
      setError('La nuit n’est pas tombée, réessaie')
    }
  }

  return { day, error, end }
}
