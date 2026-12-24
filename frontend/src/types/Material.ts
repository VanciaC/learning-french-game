import type { ColorCode } from '../shop/colors'

export type MaterialType = 'fabric' | 'thread' | 'button'

export type Material = {
  id: number
  code: string
  type: MaterialType
  name: string
  description: string
  price: number
  /** Ce que rapporte une unité revendue. */
  resalePrice: number
  lockedBy: string | null
  stock: Partial<Record<ColorCode, number>>
  extraSpools: number
}

/** Ce que le serveur répond après un achat, une vente ou un passage à la poubelle. */
export type StockChange = {
  coins: number
  quantity: number
}

export type MaterialStore = {
  capacities: Record<MaterialType, number>
  materials: Material[]
}
