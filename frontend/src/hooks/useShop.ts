import { useEffect, useState } from 'react'
import { buyItem, fetchItems } from '../api/items'
import type { Item } from '../types/Item'

export function useShop(onCoinsChange: (coins: number) => void) {
  const [items, setItems] = useState<Item[]>([])
  const [error, setError] = useState<string | null>(null)
  const [buying, setBuying] = useState(false)

  useEffect(() => {
    fetchItems()
      .then((data) => setItems(data))
      .catch(() => setError('Impossible de charger la mercerie'))
  }, [])

  async function buy(itemId: number) {
    setBuying(true)
    setError(null)

    try {
      const { coins } = await buyItem(itemId)
      setItems((current) =>
        current.map((item) => (item.id === itemId ? { ...item, owned: true } : item)),
      )
      onCoinsChange(coins)
    } catch {
      setError('Impossible d’acheter cet objet, réessaie')
    } finally {
      setBuying(false)
    }
  }

  return { items, error, buying, buy }
}