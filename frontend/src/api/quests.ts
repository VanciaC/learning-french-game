import type { Quest } from '../types/Quest'

export async function fetchQuests(courseCode: string): Promise<Quest[]> {
  const res = await fetch(`/api/courses/${courseCode}/quests`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
  })

  if (!res.ok) throw new Error('Impossible de charger les quêtes')

  return res.json()
}

type QuestReward = {
  coinsEarned: number
  coins: number
}

export async function completeQuest(questId: number): Promise<QuestReward> {
  const res = await fetch(`/api/quests/${questId}/complete`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
  })

  if (!res.ok) throw new Error('Impossible de terminer la quête')

  return res.json()
}