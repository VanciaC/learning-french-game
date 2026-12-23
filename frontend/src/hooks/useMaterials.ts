import { useEffect, useState } from 'react'
import { buyMaterial, fetchMaterials } from '../api/materials'
import type { ColorCode } from '../shop/colors'
import type { MaterialStore } from '../types/Material'

export function useMaterials(onCoinsChange: (coins: number) => void) {
  const [store, setStore] = useState<MaterialStore | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [buying, setBuying] = useState(false)

  useEffect(() => {
    fetchMaterials()
      .then((data) => setStore(data))
      .catch(() => setError('Impossible de charger les fils et les tissus'))
  }, [])

  async function buy(materialId: number, color: ColorCode, quantity: number) {
    setBuying(true)
    setError(null)

    try {
      const bought = await buyMaterial(materialId, color, quantity)
      setStore((current) => current && {
        ...current,
        materials: current.materials.map((material) =>
          material.id === materialId
            ? { ...material, stock: { ...material.stock, [color]: bought.quantity } }
            : material,
        ),
      })
      onCoinsChange(bought.coins)
    } catch {
      setError('Impossible d’acheter cette matière, réessaie')
    } finally {
      setBuying(false)
    }
  }

  return { store, error, buying, buy }
}