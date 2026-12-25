import type { ThemeProgress } from '../types/Progress'
import { authFetch } from './authFetch'

export async function fetchProgress(courseCode: string): Promise<ThemeProgress[]> {
  const res = await authFetch(`/api/courses/${courseCode}/progress`)

  if (!res.ok) throw new Error('Impossible d’ouvrir ton carnet')

  return res.json()
}
