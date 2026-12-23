import type { ItemCode } from '../shop/goods'

export type ItemCategory = 'tool' | 'decor'

export type Item = {
  id: number
  code: ItemCode
  category: ItemCategory
  name: string
  effect: string
  description: string
  price: number
  owned: boolean
  placed: boolean
}