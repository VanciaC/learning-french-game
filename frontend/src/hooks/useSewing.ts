import { useEffect, useState } from 'react'
import { fetchMaterials } from '../api/materials'
import { buySupplies, fetchCreations, fetchPatterns, sellCreation, startCreation } from '../api/sewing'
import type { MaterialStore } from '../types/Material'
import type { Creation, CreationStore, Garment, Pattern } from '../types/Sewing'

export type Sale = {
  creation: Creation
  price: number
}

const EMPTY_WORKBENCH: CreationStore = { capacity: 0, clients: 0, coinsBeforeNextClient: 0, creations: [] }

export function useSewing(onCoinsChange: (coins: number) => void) {
  const [patterns, setPatterns] = useState<Pattern[]>([])
  const [store, setStore] = useState<MaterialStore | null>(null)
  const [workbench, setWorkbench] = useState(EMPTY_WORKBENCH)
  const [lastSale, setLastSale] = useState<Sale | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    Promise.all([fetchPatterns(), fetchMaterials(), fetchCreations()])
      .then(([loadedPatterns, loadedStore, loadedWorkbench]) => {
        setPatterns(loadedPatterns)
        setStore(loadedStore)
        setWorkbench(loadedWorkbench)
      })
      .catch(() => setError('Impossible de charger la couture'))
  }, [])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    setLastSale(null)

    try {
      await action()
    } catch {
      setError('Ça n’a pas marché, recharge la page')
    } finally {
      setBusy(false)
    }
  }

  /** L'action a déjà réussi : si seule la relecture du stock échoue, on le dit avec un autre message. */
  async function refreshStock(lateError: string) {
    try {
      setStore(await fetchMaterials())
    } catch {
      setError(lateError)
    }
  }

  function start(patternId: number, fabricId: number, garment: Garment) {
    return run(async () => {
      const creation = await startCreation(patternId, fabricId, garment)
      setWorkbench((current) => ({ ...current, creations: [creation, ...current.creations] }))
      await refreshStock('Le vêtement est commencé, mais recharge la page pour voir ton stock')
    })
  }

  function buyMissing(patternId: number, fabricId: number, garment: Garment) {
    return run(async () => {
      const { coins } = await buySupplies(patternId, fabricId, garment)
      onCoinsChange(coins)
      await refreshStock('Tes matières sont achetées, mais recharge la page pour voir ton stock')
    })
  }

  function sell(creation: Creation) {
    return run(async () => {
      const { price, coins, clients } = await sellCreation(creation.id)
      setWorkbench((current) => ({
        ...current,
        clients,
        creations: current.creations.filter(({ id }) => id !== creation.id),
      }))
      setLastSale({ creation, price })
      onCoinsChange(coins)
    })
  }

  return { patterns, store, workbench, lastSale, error, busy, start, buyMissing, sell }
}
