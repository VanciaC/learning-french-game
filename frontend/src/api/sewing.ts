import type { Creation, Garment, Pattern } from '../types/Sewing'
import { authFetch } from './authFetch'

export async function fetchPatterns(): Promise<Pattern[]> {
  const res = await authFetch('/api/patterns')

  if (!res.ok) throw new Error('Impossible de charger les modèles')

  return res.json()
}

export async function fetchCreations(): Promise<Creation[]> {
  const res = await authFetch('/api/me/creations')

  if (!res.ok) throw new Error('Impossible de charger tes créations')

  return res.json()
}

export async function startCreation(
  patternId: number,
  fabricId: number,
  { color, accentColor, threadColor }: Garment,
): Promise<Creation> {
  const res = await authFetch(`/api/patterns/${patternId}/start`, 'POST', {
    fabricId,
    color,
    accentColor,
    threadColor,
  })

  if (!res.ok) throw new Error('Impossible de commencer ce vêtement')

  return res.json()
}
