import type { TutorialProgress } from '../types/Tutorial'
import { authFetch } from './authFetch'

export async function fetchTutorial(): Promise<TutorialProgress> {
  const res = await authFetch('/api/me/tutorial')

  if (!res.ok) throw new Error('Impossible de charger le tutoriel')

  return res.json()
}
