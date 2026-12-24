import type { FurnitureCode } from '../workshop/furniture'
import type { WallpaperCode } from '../workshop/wallpapers'
import type { Item } from './Item'

/** Un outil ou une décoration, qui a sa place dans la pièce. */
export type Furnishing = Omit<Item, 'code'> & { code: FurnitureCode }

export type WallpaperItem = Omit<Item, 'code' | 'category'> & {
  code: WallpaperCode
  category: 'wallpaper'
}

export type WorkshopItem = Furnishing | WallpaperItem
