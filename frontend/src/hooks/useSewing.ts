import { useEffect, useState } from 'react'
import { fetchMaterials } from '../api/materials'
import { buySupplies, fetchPatterns, startCreation } from '../api/sewing'
import type { MaterialStore } from '../types/Material'
import type { Garment, Pattern } from '../types/Sewing'

type SewingOptions = {
  onCoinsChange: (coins: number) => void
  /** Le vêtement est commencé : on passe à sa première étape. */
  onStart: (creationId: number) => void
}

export function useSewing({ onCoinsChange, onStart }: SewingOptions) {
  const [patterns, setPatterns] = useState<Pattern[]>([])
  const [store, setStore] = useState<MaterialStore | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    Promise.all([fetchPatterns(), fetchMaterials()])
      .then(([loadedPatterns, loadedStore]) => {
        setPatterns(loadedPatterns)
        setStore(loadedStore)
      })
      .catch(() => setError('Impossible de charger la couture'))
  }, [])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)

    try {
      await action()
    } catch {
      setError('Ça n’a pas marché, recharge la page')
    } finally {
      setBusy(false)
    }
  }

  function start(patternId: number, fabricId: number, garment: Garment) {
    return run(async () => {
      const { id } = await startCreation(patternId, fabricId, garment)
      onStart(id)
    })
  }

  function buyMissing(patternId: number, fabricId: number, garment: Garment) {
    return run(async () => {
      const { coins } = await buySupplies(patternId, fabricId, garment)
      onCoinsChange(coins)

      // L'achat a réussi : si seule la relecture du stock échoue, on le dit avec un autre message.
      try {
        setStore(await fetchMaterials())
      } catch {
        setError('Tes matières sont achetées, mais recharge la page pour voir ton stock')
      }
    })
  }

  return { patterns, store, error, busy, start, buyMissing }
}
