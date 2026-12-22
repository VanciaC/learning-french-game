import { useEffect, useState } from 'react'
import type { Quest } from '../types/Quest'
import { fetchQuests } from '../api/quests'
import Coins from './Coins'

const COURSE_CODE = 'fr-c1'

function QuestList() {
  const [quests, setQuests] = useState<Quest[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchQuests(COURSE_CODE)
      .then((data) => setQuests(data))
      .catch(() => setError('Impossible de charger les quêtes'))
  }, [])

  if (error) return <p>{error}</p>

  return (
    <ul>
      {quests.map((quest) => (
        <li key={quest.id}>
          <h2>{quest.title}</h2>
          <p>{quest.description}</p>
          <small>{quest.skill} · <Coins amount={quest.rewardCoins} /></small>
        </li>
      ))}
    </ul>
  )
}

export default QuestList