import { useEffect, useState } from 'react'
import { abandonCreation, fetchCreations, sellCreation } from '../api/sewing'
import type { Creation, CreationStore } from '../types/Sewing'

export type Sale = {
  creation: Creation
  price: number
}

const without = (creations: Creation[], gone: Creation) => creations.filter(({ id }) => id !== gone.id)

/** Les vêtements de la joueuse, et ce qu'elle peut en faire : vendre ou abandonner. */
export function useGarments(onCoinsChange: (coins: number) => void) {
  const [workbench, setWorkbench] = useState<CreationStore | null>(null)
  const [lastSale, setLastSale] = useState<Sale | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    fetchCreations().then(setWorkbench).catch(() => setError('Impossible de charger tes vêtements'))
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

  function sell(creation: Creation) {
    return run(async () => {
      const { price, coins, clients } = await sellCreation(creation.id)
      setWorkbench((current) => current && { ...current, clients, creations: without(current.creations, creation) })
      setLastSale({ creation, price })
      onCoinsChange(coins)
    })
  }

  function abandon(creation: Creation) {
    return run(async () => {
      await abandonCreation(creation.id)
      setWorkbench((current) => current && { ...current, creations: without(current.creations, creation) })
    })
  }

  return { workbench, lastSale, error, busy, sell, abandon }
}
