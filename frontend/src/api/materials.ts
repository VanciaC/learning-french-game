import type { ColorCode } from '../shop/colors'
import type { MaterialStore } from '../types/Material'
import { authFetch } from './authFetch'

export async function fetchMaterials(): Promise<MaterialStore> {
  const res = await authFetch('/api/materials')

  if (!res.ok) throw new Error('Impossible de charger les fils et les tissus')

  return res.json()
}

export async function buyMaterial(
  materialId: number,
  color: ColorCode,
  quantity: number,
): Promise<{ coins: number; quantity: number }> {
  const res = await authFetch(`/api/materials/${materialId}/buy`, 'POST', { color, quantity })

  if (!res.ok) throw new Error('Impossible d’acheter cette matière')

  return res.json()
}