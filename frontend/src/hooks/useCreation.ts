import { useEffect, useState } from 'react'
import { fetchItems } from '../api/items'
import { fetchCreations } from '../api/sewing'
import type { Item } from '../types/Item'
import type { Creation } from '../types/Sewing'

export function useCreation(id: number) {
  const [creation, setCreation] = useState<Creation | null>(null)
  const [tools, setTools] = useState<Item[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([fetchCreations(), fetchItems()])
      .then(([workbench, loadedTools]) => {
        const found = workbench.creations.find((candidate) => candidate.id === id)
        if (!found) return setError('Ce vêtement n’existe pas')

        setCreation(found)
        setTools(loadedTools)
      })
      .catch(() => setError('Impossible de charger ce vêtement'))
  }, [id])

  return { creation, setCreation, tools, error }
}
