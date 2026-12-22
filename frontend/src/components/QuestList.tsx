import { useEffect, useState } from 'react'
import type { Quest } from '../types/Quest'
import { completeQuest, fetchQuests } from '../api/quests'
import Coins from './Coins'

const COURSE_CODE = 'fr-c1'

type QuestListProps = {
  onCoinsChange: (coins: number) => void
}

function QuestList({ onCoinsChange }: QuestListProps) {
  const [quests, setQuests] = useState<Quest[]>([])
  const [error, setError] = useState<string | null>(null)
  const [completeError, setCompleteError] = useState<string | null>(null)
  const [pendingId, setPendingId] = useState<number | null>(null)

  useEffect(() => {
    fetchQuests(COURSE_CODE)
      .then((data) => setQuests(data))
      .catch(() => setError('Impossible de charger les quêtes'))
  }, [])

  async function handleComplete(questId: number) {
    setPendingId(questId)
    setCompleteError(null)

    try {
      const { coins } = await completeQuest(questId)
      setQuests((current) =>
        current.map((quest) => (quest.id === questId ? { ...quest, completed: true } : quest)),
      )
      onCoinsChange(coins)
    } catch {
      setCompleteError('Impossible de terminer la quête, réessaie')
    } finally {
      setPendingId(null)
    }
  }

  if (error) return <p>{error}</p>

  return (
    <>
      {completeError && <p role="alert">{completeError}</p>}
      <ul>
        {quests.map((quest) => (
          <li key={quest.id}>
            <h2>{quest.title}</h2>
            <p>{quest.description}</p>
            <small>{quest.skill} · <Coins amount={quest.rewardCoins} /></small>
            {quest.completed ? (
              <p>✓ Terminée</p>
            ) : (
              <button
                type="button"
                disabled={pendingId !== null}
                onClick={() => handleComplete(quest.id)}
              >
                Terminer la quête
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}

export default QuestList