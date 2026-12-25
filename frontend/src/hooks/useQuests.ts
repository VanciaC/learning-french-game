import { useEffect, useState } from 'react'
import { fetchQuests } from '../api/quests'
import type { Quest } from '../types/Quest'

export function useQuests(courseCode: string) {
  const [quests, setQuests] = useState<Quest[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchQuests(courseCode)
      .then((data) => setQuests(data))
      .catch(() => setError('Impossible de charger les quêtes'))
  }, [courseCode])

  return { quests, error }
}
