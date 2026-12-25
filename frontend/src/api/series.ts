import type { SeriesProgress, StartedSeries } from '../types/Series'
import { authFetch } from './authFetch'

export async function fetchSeries(questId: number): Promise<SeriesProgress> {
  const res = await authFetch(`/api/quests/${questId}/series`)

  if (!res.ok) throw new Error('Impossible de charger la série')

  return res.json()
}

/** Rend null si le lieu n'a rien à proposer à la joueuse. */
export async function startSeries(questId: number): Promise<StartedSeries | null> {
  const res = await authFetch(`/api/quests/${questId}/series`, 'POST')

  if (res.status === 404) return null

  if (!res.ok) throw new Error('Impossible de commencer la série')

  return res.json()
}

/** « J'avais écrit cette idée, avec d'autres mots. » */
export async function claimAnswer(seriesId: number, exerciseId: number): Promise<StartedSeries & { coins: number }> {
  const res = await authFetch(`/api/series/${seriesId}/claims`, 'POST', { exerciseId })

  if (!res.ok) throw new Error('Impossible de corriger la réponse')

  return res.json()
}

export async function answerExercise(
  seriesId: number,
  exerciseId: number,
  answer: string,
): Promise<StartedSeries & { coins: number }> {
  const res = await authFetch(`/api/series/${seriesId}/answers`, 'POST', { exerciseId, answer })

  if (!res.ok) throw new Error('Impossible d’envoyer la réponse')

  return res.json()
}
