import type { WorkshopItem } from '../types/WorkshopItem'
import type { WallpaperCode } from '../workshop/wallpapers'
import { authFetch } from './authFetch'

export async function fetchWorkshopItems(): Promise<WorkshopItem[]> {
  const res = await authFetch('/api/items')

  if (!res.ok) throw new Error('Impossible de charger les objets')

  return res.json()
}

export async function fetchWorkshop(): Promise<{ wallpaper: WallpaperCode }> {
  const res = await authFetch('/api/me/workshop')

  if (!res.ok) throw new Error('Impossible de charger l’atelier')

  return res.json()
}

export async function moveItem(itemId: number, placed: boolean): Promise<void> {
  const res = await authFetch(`/api/me/items/${itemId}`, 'PATCH', { placed })

  if (!res.ok) throw new Error('Impossible de déplacer cet objet')
}

export async function changeWallpaper(wallpaper: WallpaperCode): Promise<void> {
  const res = await authFetch('/api/me/workshop', 'PATCH', { wallpaper })

  if (!res.ok) throw new Error('Impossible de changer le papier peint')
}