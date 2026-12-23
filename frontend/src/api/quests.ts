import type { Quest } from '../types/Quest'
import { authFetch } from './authFetch'

export async function fetchQuests(courseCode: string): Promise<Quest[]> {
  const res = await authFetch(`/api/courses/${courseCode}/quests`)

  if (!res.ok) throw new Error('Impossible de charger les quêtes')

  return res.json()
}

type QuestReward = {
  coinsEarned: number
  coins: number
}

export async function completeQuest(questId: number): Promise<QuestReward> {
  const res = await authFetch(`/api/quests/${questId}/complete`, 'POST')

  if (!res.ok) throw new Error('Impossible de terminer la quête')

  return res.json()
}