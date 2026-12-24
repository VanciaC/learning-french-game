import { useEffect, useState } from 'react'
import { fetchMaterials } from '../api/materials'
import { fetchCreations, fetchPatterns, startCreation } from '../api/sewing'
import type { Material } from '../types/Material'
import type { Creation, Garment, Pattern } from '../types/Sewing'

export function useSewing() {
  const [patterns, setPatterns] = useState<Pattern[]>([])
  const [materials, setMaterials] = useState<Material[]>([])
  const [creations, setCreations] = useState<Creation[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [capacity, setCapacity] = useState(0)

  useEffect(() => {
    Promise.all([fetchPatterns(), fetchMaterials(), fetchCreations()])
      .then(([loadedPatterns, store, workbench]) => {
        setPatterns(loadedPatterns)
        setMaterials(store.materials)
        setCreations(workbench.creations)
        setCapacity(workbench.capacity)
      })
      .catch(() => setError('Impossible de charger la couture'))
  }, [])

  async function start(patternId: number, fabricId: number, garment: Garment) {
    setBusy(true)
    setError(null)
    let started = false

    try {
      const creation = await startCreation(patternId, fabricId, garment)
      setCreations((current) => [creation, ...current])
      started = true

      const store = await fetchMaterials()
      setMaterials(store.materials)
    } catch {
      setError(
        started
          ? 'Le vêtement est commencé, mais recharge la page pour voir ton stock'
          : 'Ça n’a pas marché, recharge la page',
      )
    } finally {
      setBusy(false)
    }
  }

  return { patterns, materials, creations, capacity, error, busy, start }
}
