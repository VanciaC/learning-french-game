import type { Creation, CreationStore, Garment, Pattern } from '../types/Sewing'
import { authFetch } from './authFetch'
import type { SewingStep } from '../workshop/steps'

export async function fetchPatterns(): Promise<Pattern[]> {
  const res = await authFetch('/api/patterns')

  if (!res.ok) throw new Error('Impossible de charger les modèles')

  return res.json()
}

export async function fetchCreations(): Promise<CreationStore> {
  const res = await authFetch('/api/me/creations')

  if (!res.ok) throw new Error('Impossible de charger tes créations')

  return res.json()
}

export async function startCreation(
  patternId: number,
  fabricId: number,
  { color, accentColor, threadColor, buttonColor }: Garment,
): Promise<Creation> {
  const res = await authFetch(`/api/patterns/${patternId}/start`, 'POST', {
    fabricId,
    color,
    accentColor,
    threadColor,
    buttonColor,
  })

  if (!res.ok) throw new Error('Impossible de commencer ce vêtement')

  return res.json()
}

export async function completeStep(creationId: number, step: SewingStep, score: number): Promise<Creation> {
  const res = await authFetch(`/api/me/creations/${creationId}/steps`, 'POST', { step, score })

  if (!res.ok) throw new Error('Impossible d’enregistrer cette étape')

  return res.json()
}
