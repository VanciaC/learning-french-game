import { useEffect, useState } from 'react'
import { buyItem } from '../api/items'
import { changeWallpaper, fetchWorkshop, fetchWorkshopItems, moveItem } from '../api/workshop'
import type { WorkshopItem } from '../types/WorkshopItem'
import type { WallpaperCode } from '../workshop/wallpapers'

export function useWorkshop(onCoinsChange: (coins: number) => void) {
  const [items, setItems] = useState<WorkshopItem[]>([])
  const [wallpaper, setWallpaper] = useState<WallpaperCode>('cream')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    Promise.all([fetchWorkshopItems(), fetchWorkshop()])
      .then(([loadedItems, workshop]) => {
        setItems(loadedItems)
        setWallpaper(workshop.wallpaper)
      })
      .catch(() => setError('Impossible de charger l’atelier'))
  }, [])

  function updateItem(itemId: number, changes: Partial<Pick<WorkshopItem, 'owned' | 'placed'>>) {
    setItems((current) =>
      current.map((item) => (item.id === itemId ? { ...item, ...changes } : item)),
    )
  }

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)

    try {
      await action()
    } catch {
      setError('Ça n’a pas marché, réessaie')
    } finally {
      setBusy(false)
    }
  }

  function buy(itemId: number) {
    return run(async () => {
      const { coins } = await buyItem(itemId)
      updateItem(itemId, { owned: true, placed: true })
      onCoinsChange(coins)
    })
  }

  function move(itemId: number, placed: boolean) {
    return run(async () => {
      await moveItem(itemId, placed)
      updateItem(itemId, { placed })
    })
  }

  function decorate(code: WallpaperCode) {
    return run(async () => {
      await changeWallpaper(code)
      setWallpaper(code)
    })
  }

  return {
    items: items.filter((item) => item.category !== 'wallpaper'),
    wallpapers: items.filter((item) => item.category === 'wallpaper'),
    wallpaper,
    error,
    busy,
    buy,
    move,
    decorate,
  }
}
