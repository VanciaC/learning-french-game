import type { FurnitureCode } from '../workshop/furniture'
import type { Item } from './Item'

export type WorkshopItem = Omit<Item, 'code'> & { code: FurnitureCode }