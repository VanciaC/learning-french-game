import type { Quest } from '../types/Quest'
import { authFetch } from './authFetch'

export async function fetchQuests(courseCode: string): Promise<Quest[]> {
  const res = await authFetch(`/api/courses/${courseCode}/quests`)

  if (!res.ok) throw new Error('Impossible de charger les quêtes')

  return res.json()
}
