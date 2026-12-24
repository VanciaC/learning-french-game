import { useEffect, useState } from 'react'
import { fetchMaterials } from '../api/materials'
import { buySupplies, fetchCreations, fetchPatterns, startCreation } from '../api/sewing'
import type { MaterialStore } from '../types/Material'
import type { Creation, Garment, Pattern } from '../types/Sewing'

export function useSewing(onCoinsChange: (coins: number) => void) {
  const [patterns, setPatterns] = useState<Pattern[]>([])
  const [store, setStore] = useState<MaterialStore | null>(null)
  const [creations, setCreations] = useState<Creation[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [capacity, setCapacity] = useState(0)

  useEffect(() => {
    Promise.all([fetchPatterns(), fetchMaterials(), fetchCreations()])
      .then(([loadedPatterns, loadedStore, workbench]) => {
        setPatterns(loadedPatterns)
        setStore(loadedStore)
        setCreations(workbench.creations)
        setCapacity(workbench.capacity)
      })
      .catch(() => setError('Impossible de charger la couture'))
  }, [])

  /** Fait une action, puis relit le stock. Si seule la relecture échoue, on le dit avec lateError. */
  async function run(action: () => Promise<void>, lateError: string) {
    setBusy(true)
    setError(null)
    let done = false

    try {
      await action()
      done = true
      setStore(await fetchMaterials())
    } catch {
      setError(done ? lateError : 'Ça n’a pas marché, recharge la page')
    } finally {
      setBusy(false)
    }
  }

  function start(patternId: number, fabricId: number, garment: Garment) {
    return run(async () => {
      const creation = await startCreation(patternId, fabricId, garment)
      setCreations((current) => [creation, ...current])
    }, 'Le vêtement est commencé, mais recharge la page pour voir ton stock')
  }

  function buyMissing(patternId: number, fabricId: number, garment: Garment) {
    return run(async () => {
      const { coins } = await buySupplies(patternId, fabricId, garment)
      onCoinsChange(coins)
    }, 'Tes matières sont achetées, mais recharge la page pour voir ton stock')
  }

  return { patterns, store, creations, capacity, error, busy, start, buyMissing }
}
