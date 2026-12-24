import type { ColorCode } from '../shop/colors'
import type { MaterialStore, StockChange } from '../types/Material'
import { authFetch } from './authFetch'

export async function fetchMaterials(): Promise<MaterialStore> {
  const res = await authFetch('/api/materials')

  if (!res.ok) throw new Error('Impossible de charger les fils et les tissus')

  return res.json()
}

export type StockAction = 'buy' | 'sell' | 'discard'

export async function changeStock(
  action: StockAction,
  materialId: number,
  color: ColorCode,
  quantity: number,
): Promise<StockChange> {
  const res = await authFetch(`/api/materials/${materialId}/${action}`, 'POST', { color, quantity })

  if (!res.ok) throw new Error('Impossible de changer le stock')

  return res.json()
}
