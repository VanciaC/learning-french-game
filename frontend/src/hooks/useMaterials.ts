import { useCallback, useEffect, useState } from 'react'
import { changeStock, fetchMaterials, type StockAction } from '../api/materials'
import type { ColorCode } from '../shop/colors'
import type { MaterialStore } from '../types/Material'

const FAILURES: Record<StockAction, string> = {
  buy: 'Impossible d’acheter cette matière, réessaie',
  sell: 'Impossible de vendre cette matière, réessaie',
  discard: 'Impossible de jeter cette matière, réessaie',
}

export function useMaterials(onCoinsChange: (coins: number) => void) {
  const [store, setStore] = useState<MaterialStore | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const reload = useCallback(() => {
    fetchMaterials()
      .then((data) => setStore(data))
      .catch(() => setError('Impossible de charger les fils et les tissus'))
  }, [])

  useEffect(reload, [reload])

  async function change(action: StockAction, materialId: number, color: ColorCode, quantity: number) {
    setBusy(true)
    setError(null)

    try {
      const changed = await changeStock(action, materialId, color, quantity)
      setStore((current) => current && {
        ...current,
        materials: current.materials.map((material) =>
          material.id === materialId
            ? { ...material, stock: { ...material.stock, [color]: changed.quantity } }
            : material,
        ),
      })
      onCoinsChange(changed.coins)
    } catch {
      setError(FAILURES[action])
    } finally {
      setBusy(false)
    }
  }

  return { store, error, busy, change, reload }
}
