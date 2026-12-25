import { useEffect, useState } from 'react'
import { endDay, fetchDay } from '../api/day'
import type { Day } from '../types/Day'
import { COURSE_CODE } from '../village/course'
import { getLastDay, rememberDay } from '../village/lastDay'

/** null tant qu'on ne sait pas : on ne montre ni la nuit ni la tournée au hasard. */
export function useDay() {
  const [day, setDay] = useState<Day | null>(getLastDay)
  /** Vrai seulement si la nuit vient de tomber ici : on ne rejoue pas la scène en revenant d'un lieu. */
  const [isNightFalling, setIsNightFalling] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function update(next: Day) {
    rememberDay(next)
    setDay(next)
  }

  useEffect(() => {
    // Sans cette réponse, on garde ce qu'on savait : rien d'autre n'est bloqué.
    fetchDay(COURSE_CODE).then(update).catch(() => undefined)
  }, [])

  async function end() {
    setError(null)

    try {
      update(await endDay(COURSE_CODE))
      setIsNightFalling(true)
    } catch {
      setError('La nuit n’est pas tombée, réessaie')
    }
  }

  return { day, isNightFalling, error, end }
}
