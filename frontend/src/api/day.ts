import type { Day } from '../types/Day'
import { authFetch } from './authFetch'

export async function fetchDay(courseCode: string): Promise<Day> {
  const res = await authFetch(`/api/courses/${courseCode}/day`)

  if (!res.ok) throw new Error('Impossible de savoir s’il fait nuit')

  return res.json()
}

/** Laisse tomber la nuit. Refusé tant que la tournée n'est pas finie. */
export async function endDay(courseCode: string): Promise<Day> {
  const res = await authFetch(`/api/courses/${courseCode}/day/end`, 'POST')

  if (!res.ok) throw new Error('Impossible de laisser tomber la nuit')

  return res.json()
}
