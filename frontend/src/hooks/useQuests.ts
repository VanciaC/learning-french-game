import { useEffect, useState } from 'react'
import { completeQuest, fetchQuests } from '../api/quests'
import type { Quest } from '../types/Quest'

export function useQuests(courseCode: string, onCoinsChange: (coins: number) => void) {
  const [quests, setQuests] = useState<Quest[]>([])
  const [error, setError] = useState<string | null>(null)
  const [completing, setCompleting] = useState(false)

  useEffect(() => {
    fetchQuests(courseCode)
      .then((data) => setQuests(data))
      .catch(() => setError('Impossible de charger les quêtes'))
  }, [courseCode])

  async function complete(questId: number) {
    setCompleting(true)
    setError(null)

    try {
      const { coins } = await completeQuest(questId)
      setQuests((current) =>
        current.map((quest) => (quest.id === questId ? { ...quest, completed: true } : quest)),
      )
      onCoinsChange(coins)
    } catch {
      setError('Impossible de terminer la quête, réessaie')
    } finally {
      setCompleting(false)
    }
  }

  return { quests, error, completing, complete }
}