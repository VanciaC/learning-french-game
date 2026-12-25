import type { Creation, CreationStore, Garment, Pattern, SaleReceipt } from '../types/Sewing'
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

function createOrder(fabricId: number, { color, accentColor, threadColor, buttonColor }: Garment) {
  return { fabricId, color, accentColor, threadColor, buttonColor }
}

/** Achète d'un coup les matières qui manquent, et rend le nouveau solde. */
export async function buySupplies(
  patternId: number,
  fabricId: number,
  garment: Garment,
): Promise<{ coins: number }> {
  const res = await authFetch(`/api/patterns/${patternId}/supply`, 'POST', createOrder(fabricId, garment))

  if (!res.ok) throw new Error('Impossible d’acheter ces matières')

  return res.json()
}

export async function startCreation(
  patternId: number,
  fabricId: number,
  garment: Garment,
): Promise<Creation> {
  const res = await authFetch(`/api/patterns/${patternId}/start`, 'POST', createOrder(fabricId, garment))

  if (!res.ok) throw new Error('Impossible de commencer ce vêtement')

  return res.json()
}

export async function completeStep(creationId: number, step: SewingStep, score: number): Promise<Creation> {
  const res = await authFetch(`/api/me/creations/${creationId}/steps`, 'POST', { step, score })

  if (!res.ok) throw new Error('Impossible d’enregistrer cette étape')

  return res.json()
}

/** Défait un vêtement commencé. Ses matières reviennent dans la réserve. */
export async function abandonCreation(creationId: number): Promise<void> {
  const res = await authFetch(`/api/me/creations/${creationId}`, 'DELETE')

  if (!res.ok) throw new Error('Impossible d’abandonner ce vêtement')
}

export async function sellCreation(creationId: number): Promise<SaleReceipt> {
  const res = await authFetch(`/api/me/creations/${creationId}/sell`, 'POST')

  if (!res.ok) throw new Error('Impossible de vendre ce vêtement')

  return res.json()
}
