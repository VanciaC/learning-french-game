import type { ItemCode } from '../shop/goods'

export type Item = {
  id: number
  code: ItemCode
  name: string
  effect: string
  description: string
  price: number
  owned: boolean
}