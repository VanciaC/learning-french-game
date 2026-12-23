import cream from '../assets/workshop/wall-cream.png'
import pink from '../assets/workshop/wall-pink.png'
import sage from '../assets/workshop/wall-sage.png'

export type WallpaperCode = 'cream' | 'sage' | 'pink'

type Wallpaper = {
  name: string
  color: string
  image: string
}

export const WALLPAPERS: Record<WallpaperCode, Wallpaper> = {
  cream: { name: 'Crème', color: '#efe0c0', image: cream },
  sage: { name: 'Sauge', color: '#a9bc9c', image: sage },
  pink: { name: 'Rose poudré', color: '#e0b3a8', image: pink },
}

export const WALLPAPER_CODES = Object.keys(WALLPAPERS) as WallpaperCode[]