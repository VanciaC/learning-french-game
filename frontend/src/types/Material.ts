import type { ColorCode } from '../shop/colors'

export type MaterialType = 'fabric' | 'thread' | 'button'

export type Material = {
  id: number
  code: string
  type: MaterialType
  name: string
  description: string
  price: number
  lockedBy: string | null
  stock: Partial<Record<ColorCode, number>>
  extraSpools: number
}

export type MaterialStore = {
  capacities: Record<MaterialType, number>
  materials: Material[]
}
