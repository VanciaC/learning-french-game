import type { Item } from '../types/Item'
import { authFetch } from './authFetch'

export async function fetchItems(): Promise<Item[]> {
  const res = await authFetch('/api/items?category=tool')

  if (!res.ok) throw new Error('Impossible de charger la mercerie')

  return res.json()
}

export async function buyItem(itemId: number): Promise<{ coins: number }> {
  const res = await authFetch(`/api/items/${itemId}/buy`, 'POST')

  if (!res.ok) throw new Error('Impossible d’acheter cet objet')

  return res.json()
}